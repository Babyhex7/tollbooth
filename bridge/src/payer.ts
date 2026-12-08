import { spawn } from "node:child_process";
import { assertAddr, assertId, type ChainConfig, defaultConfig } from "./chain.ts";
import type { ChargeResult, Payer } from "./client.ts";

export interface GnokeyOptions {
  bin?: string; // path to gnokey
  home?: string; // keybase dir
  key: string; // signing key name (the agent)
  password: string;
  cfg?: ChainConfig;
  gasWanted?: string;
  gasFee?: string;
}

/** Submits Tollbooth.Charge through the official `gnokey` CLI (no home-made signing). */
export class GnokeyPayer implements Payer {
  constructor(private o: GnokeyOptions) {}

  charge(p: { owner: string; provider: string; units: number; callID: string }): Promise<ChargeResult> {
    const cfg = this.o.cfg ?? defaultConfig();
    if (!Number.isInteger(p.units) || p.units <= 0) return Promise.resolve({ ok: false, error: "bad units" });
    try {
      assertAddr(p.owner);
      assertId(p.provider, "provider");
      assertId(p.callID, "callID");
    } catch (e) {
      return Promise.resolve({ ok: false, error: (e as Error).message });
    }
    const args = [
      "maketx", "call",
      "-pkgpath", `gno.land/r/${cfg.ns}/tollbooth`,
      "-func", "Charge",
      "-args", p.owner,
      "-args", p.provider,
      "-args", String(p.units),
      "-args", p.callID,
      "-gas-fee", this.o.gasFee ?? "1000000ugnot",
      "-gas-wanted", this.o.gasWanted ?? "50000000",
      "-broadcast",
      "-chainid", cfg.chainId,
      "-remote", cfg.rpc.replace(/^https?:\/\//, ""),
      ...(this.o.home ? ["-home", this.o.home] : []),
      "-insecure-password-stdin",
      this.o.key,
    ];
    return new Promise((resolve) => {
      // execFile-style spawn without a shell: arguments are never interpreted.
      const child = spawn(this.o.bin ?? "gnokey", args, { stdio: ["pipe", "pipe", "pipe"] });
      let out = "";
      child.stdout.on("data", (d) => (out += d));
      child.stderr.on("data", (d) => (out += d));
      child.on("error", (e) => resolve({ ok: false, error: `gnokey: ${e.message}` }));
      child.on("close", () => {
        if (/OK!/.test(out)) {
          resolve({ ok: true, txHash: /TX HASH:\s+(\S+)/.exec(out)?.[1] });
        } else {
          const msg = /(?:Log|Data|error)[:=]?\s*(.{0,200})/i.exec(out)?.[1] ?? out.slice(0, 200);
          resolve({ ok: false, error: msg.replace(/\s+/g, " ").trim() });
        }
      });
      child.stdin.end(`${this.o.password}\n`); // LF-only
    });
  }
}
