import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Chain, defaultConfig } from "../src/chain.ts";
import { payingFetch } from "../src/client.ts";
import { createDemoServer } from "../src/demo-api.ts";
import { GnokeyPayer } from "../src/payer.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");

const cfg = defaultConfig();
const chain = new Chain(cfg);
const owner = process.env.TOLLBOOTH_OWNER ?? "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
const gnokeyBin = process.env.GNOKEY_BIN ?? path.join(root, "bin", process.platform === "win32" ? "gnokey.exe" : "gnokey");
const keyHome = process.env.TOLLBOOTH_KEY_HOME ?? path.join(root, "devnode", "keys");
const keyPass = process.env.TOLLBOOTH_KEY_PASS ?? "password123";

const server = createDemoServer();
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const port = (server.address() as { port: number }).port;
const url = `http://127.0.0.1:${port}/market-summary`;

try {
  // 1) Unpaid request -> 402
  const chRes = await fetch(url);
  assert.equal(chRes.status, 402);
  console.log("PASS 1: unpaid request returned 402 Payment Required");

  // 2) payingFetch -> 402 -> Charge via gnokey -> IsPaid on-chain -> 200
  const before = await chain.balanceOf(owner);
  const payer = new GnokeyPayer({ bin: gnokeyBin, home: keyHome, key: "agent", password: keyPass, cfg });
  const { response, paid } = await payingFetch(url, {}, { payer, owner, maxAmount: 50_000n, chain });
  assert.equal(response.status, 200);
  const body = (await response.json()) as { service: string };
  assert.equal(body.service, "market-summary");
  const after = await chain.balanceOf(owner);
  assert.equal(before - after, 10_000n);
  console.log(`PASS 2: paid ${paid?.amount} ugnot (callID=${paid?.callID}), balance ${before} -> ${after}`);
} finally {
  server.close();
}
