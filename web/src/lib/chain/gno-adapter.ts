import { buildGnokeyCommand, type ChainAdapter, type ChainStatus, type RenderResult, type TxResult } from "./adapter";
import { callAdenaContract, hasAdena } from "./adena";

const DEFAULT_RPC = process.env.NEXT_PUBLIC_GNO_RPC ?? "http://127.0.0.1:26657";
const DEFAULT_NS = process.env.NEXT_PUBLIC_GNO_NAMESPACE ?? "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
const DEFAULT_CHAIN_ID = process.env.NEXT_PUBLIC_GNO_CHAIN_ID ?? "dev";

const SAFE_ID = /^[A-Za-z0-9_.:-]{1,96}$/;
const ADDR = /^g1[a-z0-9]{38}$/;

function b64Encode(str: string): string {
  if (typeof window === "undefined") return Buffer.from(str, "utf8").toString("base64");
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function b64Decode(b64: string): string {
  if (!b64) return "";
  if (typeof window === "undefined") return Buffer.from(b64, "base64").toString("utf8");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export interface LiveProvider {
  name: string;
  priceUgnot: number;
  calls: number;
  earnedUgnot: number;
}

export function parseRenderProviders(markdown: string): LiveProvider[] {
  const rows: LiveProvider[] = [];
  const re = /^\|\s*\[([^\]]+)\]\([^)]+\)\s*\|\s*([\d.]+)\s*\|\s*(\d+)\s*\|\s*([\d.]+)\s*\|$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markdown)) !== null) {
    rows.push({
      name: m[1],
      priceUgnot: Math.round(Number(m[2]) * 1_000_000),
      calls: Number(m[3]),
      earnedUgnot: Math.round(Number(m[4]) * 1_000_000),
    });
  }
  return rows;
}

function unquoteQevalString(raw: string): string {
  const m = /^\("([\s\S]*)"\s+string\)$/.exec(raw.trim());
  if (!m) return raw;
  return m[1]
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");
}

export class GnoAdapter implements ChainAdapter {
  readonly mode = "live" as const;
  readonly rpcUrl = DEFAULT_RPC;
  readonly namespace = DEFAULT_NS;
  readonly chainId = DEFAULT_CHAIN_ID;
  readonly realmPath = `gno.land/r/${DEFAULT_NS}/tollbooth`;

  private async rpcCall(method: string, params: Record<string, unknown> = {}) {
    const res = await fetch("/api/gno/rpc", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    });
    if (!res.ok) {
      throw new Error(`RPC proxy HTTP ${res.status}`);
    }
    const json = (await res.json()) as { error?: { message?: string }; result?: unknown };
    if (json.error) throw new Error(json.error.message ?? "RPC error");
    return json.result;
  }

  private async abci(path: string, data: string): Promise<string> {
    const result = (await this.rpcCall("abci_query", {
      path,
      data: b64Encode(data),
    })) as { response?: { ResponseBase?: { Error?: unknown; Log?: string; Data?: string } } };
    const rb = result?.response?.ResponseBase;
    if (rb?.Error) {
      throw new Error(rb.Log || "ABCI query failed");
    }
    return b64Decode(rb?.Data ?? "");
  }

  async getStatus(): Promise<ChainStatus> {
    try {
      const res = (await this.rpcCall("status")) as {
        node_info?: { network?: string };
        sync_info?: { latest_block_height?: string };
      };
      return {
        mode: "live",
        connected: true,
        rpcUrl: this.rpcUrl,
        chainId: res?.node_info?.network || this.chainId,
        namespace: this.namespace,
        realmPath: this.realmPath,
        blockHeight: Number(res?.sync_info?.latest_block_height ?? 0),
      };
    } catch (err) {
      return {
        mode: "live",
        connected: false,
        rpcUrl: this.rpcUrl,
        chainId: this.chainId,
        namespace: this.namespace,
        realmPath: this.realmPath,
        error: (err as Error).message || "Unable to reach Gno RPC",
      };
    }
  }

  async getBalance(addr: string): Promise<{ ugnot: number; source: "on-chain"; error?: string }> {
    if (!ADDR.test(addr)) return { ugnot: 0, source: "on-chain", error: "Invalid Gno address" };
    try {
      const out = await this.abci("vm/qeval", `${this.realmPath}.BalanceOf("${addr}")`);
      const m = /\((-?\d+)\s+u?int64\)/.exec(out);
      return { ugnot: m ? Number(m[1]) : 0, source: "on-chain" };
    } catch (err) {
      return { ugnot: 0, source: "on-chain", error: (err as Error).message };
    }
  }

  async getAllowance(owner: string, agent: string) {
    if (!ADDR.test(owner) || !ADDR.test(agent)) {
      return { maxPerCall: 0, dailyCap: 0, spentToday: 0, source: "on-chain" as const };
    }
    const out = await this.abci("vm/qeval", `${this.realmPath}.Allowance("${owner}","${agent}")`);
    const nums = [...out.matchAll(/\((-?\d+)\s+int64\)/g)].map((m) => Number(m[1]));
    return {
      maxPerCall: nums[0] ?? 0,
      dailyCap: nums[1] ?? 0,
      spentToday: nums[2] ?? 0,
      source: "on-chain" as const,
    };
  }

  async getPrice(provider: string) {
    if (!SAFE_ID.test(provider)) return { ugnot: 0, source: "on-chain" as const };
    const out = await this.abci("vm/qeval", `${this.realmPath}.PriceOf("${provider}")`);
    const m = /\((-?\d+)\s+u?int64\)/.exec(out);
    return { ugnot: m ? Number(m[1]) : 0, source: "on-chain" as const };
  }

  async isPaid(provider: string, callID: string, minAmount: number) {
    if (!SAFE_ID.test(provider) || !SAFE_ID.test(callID)) return { paid: false, source: "on-chain" as const };
    const out = await this.abci("vm/qeval", `${this.realmPath}.IsPaid("${provider}","${callID}",${minAmount})`);
    return { paid: out.trim().startsWith("(true"), source: "on-chain" as const };
  }

  async renderDashboard(path: string): Promise<RenderResult> {
    if (path && !/^[A-Za-z0-9_./:-]{0,128}$/.test(path)) {
      return { markdown: "", source: "on-chain", error: "Invalid render path" };
    }
    try {
      let markdown = "";
      try {
        markdown = await this.abci("vm/qrender", `${this.realmPath}:${path}`);
      } catch {
        const raw = await this.abci("vm/qeval", `${this.realmPath}.Render("${path}")`);
        markdown = unquoteQevalString(raw);
      }
      const m = /!\[[^\]]*\]\((data:image\/svg\+xml;base64,[^)]+)\)/.exec(markdown);
      return { markdown, svgDataUri: m?.[1], source: "on-chain" };
    } catch (err) {
      return { markdown: "", source: "on-chain", error: (err as Error).message };
    }
  }

  private async submitOrFallback(caller: string, func: string, args: string[], send?: string): Promise<TxResult> {
    const gnokeyCommand = buildGnokeyCommand({
      pkgPath: this.realmPath,
      func,
      args,
      send,
      chainId: this.chainId,
      rpc: this.rpcUrl,
    });
    if (!hasAdena()) {
      return {
        ok: false,
        walletUnavailable: true,
        error: "Adena wallet extension is not installed. Run the gnokey command below to broadcast on-chain.",
        gnokeyCommand,
        source: "on-chain",
      };
    }
    const res = await callAdenaContract({ caller, pkgPath: this.realmPath, func, args, send });
    if (!res.ok) {
      return { ok: false, error: res.error, gnokeyCommand, source: "on-chain" };
    }
    return { ok: true, txHash: res.txHash, source: "on-chain" };
  }

  deposit(caller: string, ugnot: number) {
    return this.submitOrFallback(caller, "Deposit", [], `${ugnot}ugnot`);
  }

  withdraw(caller: string, ugnot: number) {
    return this.submitOrFallback(caller, "Withdraw", [String(ugnot)]);
  }

  authorizeAgent(caller: string, agent: string, maxPerCallUgnot: number, dailyCapUgnot: number) {
    return this.submitOrFallback(caller, "Authorize", [agent, String(maxPerCallUgnot), String(dailyCapUgnot)]);
  }

  revokeAgent(caller: string, agent: string) {
    return this.submitOrFallback(caller, "Revoke", [agent]);
  }

  registerProvider(caller: string, name: string, priceUgnot: number) {
    return this.submitOrFallback(caller, "RegisterProvider", [name, String(priceUgnot)]);
  }

  claimEarnings(caller: string) {
    return this.submitOrFallback(caller, "ClaimEarnings", []);
  }
}
