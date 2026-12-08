import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { parseInt64 } from "../src/chain.ts";
import { CALL_ID_HEADER, payingFetch, type Payer } from "../src/client.ts";
import { paywall } from "../src/paywall.ts";

test("parseInt64 parses qeval responses", () => {
  assert.equal(parseInt64("(5000000 int64)"), 5000000n);
  assert.equal(parseInt64("(0 uint64)"), 0n);
  assert.throws(() => parseInt64("invalid"));
});

test("402 challenge -> on-chain charge -> verified release -> replay blocked", async () => {
  const paidCalls = new Set<string>();
  const fakeChain = {
    realm: "gno.land/r/test/tollbooth",
    cfg: { rpc: "http://127.0.0.1:26657", ns: "test", chainId: "dev" },
    providerAddr: async () => "g1provider000000000000000000000000000000",
    isPaid: async (_prov: string, callID: string) => paidCalls.has(callID),
  };

  const guard = paywall({
    chain: fakeChain,
    provider: "market",
    pricePerUnit: 10_000n,
    service: "market-summary",
  });

  const server = http.createServer(async (req, res) => {
    const webReq = new Request(`http://127.0.0.1${req.url}`, {
      method: req.method,
      headers: req.headers as Record<string, string>,
    });
    const out = await guard(webReq, () => Response.json({ secret: "alpha" }));
    const headers: Record<string, string> = {};
    out.headers.forEach((v, k) => (headers[k] = v));
    res.writeHead(out.status, headers);
    res.end(await out.text());
  });

  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address() as { port: number };
  const url = `http://127.0.0.1:${addr.port}/`;

  try {
    const payer: Payer = {
      async charge({ callID }) {
        paidCalls.add(callID);
        return { ok: true, txHash: "0xdeadbeef" };
      },
    };

    const res = await payingFetch(url, {}, { payer, owner: "g1owner000000000000000000000000000000000", maxAmount: 50_000n });
    assert.equal(res.response.status, 200);
    assert.deepEqual(await res.response.json(), { secret: "alpha" });
    assert.equal(res.paid?.amount, 10_000n);

    // Reusing the same callID must be rejected (409 already_consumed)
    const replay = await fetch(url, { headers: { [CALL_ID_HEADER]: res.paid!.callID } });
    assert.equal(replay.status, 409);

    // Client-side maxAmount guardrail rejects overpriced challenges before paying
    await assert.rejects(
      () => payingFetch(url, {}, { payer, owner: "g1owner000000000000000000000000000000000", maxAmount: 5_000n }),
      /exceeds client cap/,
    );
  } finally {
    server.close();
  }
});
