/** Read-only access to the Tollbooth realm over Gno JSON-RPC (ABCI queries). */

export interface ChainConfig {
  rpc: string;
  ns: string;
  chainId: string;
}

export const defaultConfig = (): ChainConfig => ({
  rpc: process.env.GNO_RPC ?? "http://127.0.0.1:26657",
  ns: process.env.GNO_NS ?? "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5",
  chainId: process.env.GNO_CHAIN_ID ?? "dev",
});

// Values are embedded into a Gno expression: validate strictly to prevent injection.
const SAFE_ID = /^[A-Za-z0-9_.:-]{1,96}$/;
const ADDR = /^g1[a-z0-9]{38}$/;
export const assertId = (s: string, what: string) => {
  if (!SAFE_ID.test(s)) throw new Error(`invalid ${what}`);
  return s;
};
export const assertAddr = (s: string) => {
  if (!ADDR.test(s)) throw new Error("invalid address");
  return s;
};

export class Chain {
  constructor(public cfg: ChainConfig = defaultConfig()) {}

  get realm() {
    return `gno.land/r/${this.cfg.ns}/tollbooth`;
  }

  private async abci(path: string, data: string): Promise<string> {
    const res = await fetch(this.cfg.rpc, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "abci_query",
        params: { path, data: Buffer.from(data).toString("base64") },
      }),
    });
    if (!res.ok) throw new Error(`rpc http ${res.status}`);
    const j = (await res.json()) as any;
    if (j.error) throw new Error(`rpc: ${j.error.message ?? JSON.stringify(j.error)}`);
    const rb = j.result?.response?.ResponseBase;
    if (rb?.Error) throw new Error(`query failed: ${rb.Log || JSON.stringify(rb.Error)}`);
    return Buffer.from(rb?.Data ?? "", "base64").toString("utf8");
  }

  qeval(expr: string) {
    return this.abci("vm/qeval", `${this.realm}.${expr}`);
  }

  qrender(path: string) {
    return this.abci("vm/qrender", `${this.realm}:${path}`);
  }

  async balanceOf(addr: string): Promise<bigint> {
    return parseInt64(await this.qeval(`BalanceOf("${assertAddr(addr)}")`));
  }

  async isPaid(provider: string, callID: string, minAmount: bigint): Promise<boolean> {
    const out = await this.qeval(`IsPaid("${assertId(provider, "provider")}","${assertId(callID, "callID")}",${minAmount})`);
    return out.trim().startsWith("(true");
  }

  async priceOf(provider: string): Promise<bigint> {
    return parseInt64(await this.qeval(`PriceOf("${assertId(provider, "provider")}")`));
  }

  async providerAddr(provider: string): Promise<string> {
    const m = /"(g1[a-z0-9]{38})"/.exec(await this.qeval(`ProviderAddr("${assertId(provider, "provider")}")`));
    if (!m) throw new Error("unknown provider");
    return m[1];
  }

  async allowance(owner: string, agent: string) {
    const out = await this.qeval(`Allowance("${assertAddr(owner)}","${assertAddr(agent)}")`);
    const n = [...out.matchAll(/\((-?\d+) int64\)/g)].map((m) => BigInt(m[1]));
    return { maxPerCall: n[0] ?? 0n, dailyCap: n[1] ?? 0n, spentToday: n[2] ?? 0n };
  }
}

export function parseInt64(s: string): bigint {
  const m = /\((-?\d+) u?int64\)/.exec(s);
  if (!m) throw new Error(`unexpected qeval output: ${s.slice(0, 80)}`);
  return BigInt(m[1]);
}
