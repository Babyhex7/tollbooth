import { randomBytes } from "node:crypto";
import { CALL_ID_HEADER, type Challenge } from "./client.ts";
import type { Chain } from "./chain.ts";

export interface PaywallOptions {
  chain: Pick<Chain, "isPaid" | "providerAddr" | "realm" | "cfg">;
  /** Provider name registered on the realm. */
  provider: string;
  /** Price per unit in ugnot (must match the on-chain price, it is what the contract charges). */
  pricePerUnit: bigint;
  units?: number;
  service: string;
  /** How long an issued callID stays valid. */
  ttlMs?: number;
  /** Max outstanding challenges kept in memory. */
  maxOutstanding?: number;
}

interface Issued {
  amount: bigint;
  expires: number;
  served: boolean;
}

/**
 * Provider-side paywall (web-standard Request -> Response).
 *
 *   const guard = paywall({ chain, provider: "market", pricePerUnit: 10000n, service: "market-summary" });
 *   const res = await guard(req, () => Response.json(data));
 *
 * Content is released ONLY after Tollbooth.IsPaid confirms the callID on-chain,
 * and each paid callID releases content exactly once.
 */
export function paywall(o: PaywallOptions) {
  const units = o.units ?? 1;
  const amount = o.pricePerUnit * BigInt(units);
  const ttl = o.ttlMs ?? 5 * 60_000;
  const cap = o.maxOutstanding ?? 10_000;
  const issued = new Map<string, Issued>();

  const sweep = () => {
    const now = Date.now();
    for (const [k, v] of issued) if (v.expires < now) issued.delete(k);
    while (issued.size >= cap) issued.delete(issued.keys().next().value as string);
  };

  async function challenge(): Promise<Response> {
    sweep();
    const callID = `tb-${Date.now().toString(36)}-${randomBytes(8).toString("hex")}`;
    issued.set(callID, { amount, expires: Date.now() + ttl, served: false });
    const body: Challenge = {
      error: "payment_required",
      provider: { name: o.provider, address: await o.chain.providerAddr(o.provider) },
      amount: amount.toString(),
      units,
      callID,
      service: o.service,
      realm: o.chain.realm,
      chainId: o.chain.cfg.chainId,
    };
    return Response.json(body, { status: 402, headers: { [CALL_ID_HEADER]: callID, "cache-control": "no-store" } });
  }

  return async (req: Request, handler: (req: Request) => Response | Promise<Response>): Promise<Response> => {
    const callID = req.headers.get(CALL_ID_HEADER);
    if (!callID) return challenge();

    const rec = issued.get(callID);
    if (!rec || rec.expires < Date.now()) return challenge(); // unknown/expired: never trust client-chosen IDs
    if (rec.served) {
      return Response.json({ error: "already_consumed", callID }, { status: 409 });
    }

    let paid = false;
    for (let i = 0; i < 3 && !paid; i++) {
      paid = await o.chain.isPaid(o.provider, callID, rec.amount);
      if (!paid && i < 2) await new Promise((r) => setTimeout(r, 400));
    }
    if (!paid) {
      return Response.json({ error: "payment_not_found", callID }, { status: 402, headers: { [CALL_ID_HEADER]: callID } });
    }

    rec.served = true; // set before handler so concurrent retries cannot double-spend the receipt
    return handler(req);
  };
}
