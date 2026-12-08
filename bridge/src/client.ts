import type { Chain } from "./chain.ts";

/** Parsed HTTP 402 challenge issued by a provider (see paywall.ts). */
export interface Challenge {
  error: "payment_required";
  provider: { name: string; address: string };
  amount: string; // ugnot, decimal string
  units: number;
  callID: string;
  service: string;
  realm: string;
  chainId: string;
}

export interface ChargeResult {
  ok: boolean;
  txHash?: string;
  error?: string;
}

/** Anything that can submit Tollbooth.Charge on-chain (gnokey CLI, wallet, test fake). */
export interface Payer {
  charge(p: { owner: string; provider: string; units: number; callID: string }): Promise<ChargeResult>;
}

export interface PayingFetchOptions {
  payer: Payer;
  owner: string;
  /** Client-side guardrail in ugnot: refuse challenges above this (the contract also enforces MaxPerCall). */
  maxAmount?: bigint;
  chain?: Chain;
}

export interface PaidResponse {
  response: Response;
  paid?: { amount: bigint; callID: string; txHash?: string; provider: string };
}

export const CALL_ID_HEADER = "x-tollbooth-call-id";

/**
 * fetch() that transparently handles the 402 flow:
 * request -> 402 challenge -> Charge on-chain -> retry with callID header.
 */
export async function payingFetch(url: string, init: RequestInit, o: PayingFetchOptions): Promise<PaidResponse> {
  const first = await fetch(url, init);
  if (first.status !== 402) return { response: first };

  const ch = (await first.json()) as Challenge;
  if (ch.error !== "payment_required" || !ch.callID || !ch.provider?.name) {
    throw new Error("tollbooth: malformed 402 challenge");
  }
  const amount = BigInt(ch.amount);
  if (o.maxAmount !== undefined && amount > o.maxAmount) {
    throw new Error(`tollbooth: price ${amount} ugnot exceeds client cap ${o.maxAmount}`);
  }
  const r = await o.payer.charge({ owner: o.owner, provider: ch.provider.name, units: ch.units, callID: ch.callID });
  if (!r.ok) throw new Error(`tollbooth: payment rejected: ${r.error ?? "unknown"}`);

  const headers = new Headers(init.headers);
  headers.set(CALL_ID_HEADER, ch.callID);
  const second = await fetch(url, { ...init, headers });
  return { response: second, paid: { amount, callID: ch.callID, txHash: r.txHash, provider: ch.provider.name } };
}
