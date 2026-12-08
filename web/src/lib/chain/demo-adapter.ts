import { INITIAL_DEMO_STATE } from "@/lib/demo/data";
import type { DemoStoreState, Transaction } from "@/lib/domain/types";
import type { ChainAdapter, ChainStatus, RenderResult, TxResult } from "./adapter";

const STORAGE_KEY = "tollbooth_demo_state_v1";

function fakeHash(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < 42; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `${out}=`;
}

export function loadDemoState(): DemoStoreState {
  if (typeof window === "undefined") return structuredClone(INITIAL_DEMO_STATE);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_DEMO_STATE);
    return JSON.parse(raw) as DemoStoreState;
  } catch {
    return structuredClone(INITIAL_DEMO_STATE);
  }
}

export function saveDemoState(state: DemoStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export class DemoAdapter implements ChainAdapter {
  readonly mode = "demo" as const;

  async getStatus(): Promise<ChainStatus> {
    return {
      mode: "demo",
      connected: true,
      rpcUrl: "demo://local-simulation",
      chainId: "demo-sandbox",
      namespace: "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5",
      realmPath: "gno.land/r/tollbooth/tollbooth",
      blockHeight: 1485,
    };
  }

  async getBalance(): Promise<{ ugnot: number; source: "demo" }> {
    return { ugnot: loadDemoState().balanceUgnot, source: "demo" };
  }

  async getAllowance(_owner: string, agent: string) {
    const found = loadDemoState().agents.find((a) => a.address === agent);
    return {
      maxPerCall: found?.maxPerCallUgnot ?? 0,
      dailyCap: found?.dailyCapUgnot ?? 0,
      spentToday: found?.spentTodayUgnot ?? 0,
      source: "demo" as const,
    };
  }

  async getPrice(provider: string) {
    const p = loadDemoState().providers.find((x) => x.name === provider);
    return { ugnot: p?.pricePerUnitUgnot ?? 10_000, source: "demo" as const };
  }

  async isPaid(_provider: string, callID: string) {
    const hit = loadDemoState().transactions.some((t) => t.callID === callID && t.status === "confirmed");
    return { paid: hit, source: "demo" as const };
  }

  async renderDashboard(path: string): Promise<RenderResult> {
    const s = loadDemoState();
    const balGnot = (s.balanceUgnot / 1_000_000).toFixed(2);
    return {
      source: "demo",
      markdown: `# Tollbooth (Demo Mode)\n\nPath: \`${path || "(home)"}\` · Balance: **${balGnot} GNOT**`,
    };
  }

  async deposit(_caller: string, ugnot: number): Promise<TxResult> {
    const s = loadDemoState();
    s.balanceUgnot += ugnot;
    s.totalDepositedUgnot += ugnot;
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      hash: fakeHash(),
      type: "deposit",
      amountUgnot: ugnot,
      timestamp: new Date().toISOString(),
      status: "confirmed",
      blockHeight: 1486,
      source: "demo",
    };
    s.transactions.unshift(tx);
    saveDemoState(s);
    return { ok: true, txHash: tx.hash, source: "demo" };
  }

  async withdraw(_caller: string, ugnot: number): Promise<TxResult> {
    const s = loadDemoState();
    if (ugnot > s.balanceUgnot) {
      return { ok: false, error: "Insufficient prepaid balance", source: "demo" };
    }
    s.balanceUgnot -= ugnot;
    s.totalWithdrawnUgnot += ugnot;
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      hash: fakeHash(),
      type: "withdrawal",
      amountUgnot: ugnot,
      timestamp: new Date().toISOString(),
      status: "confirmed",
      blockHeight: 1487,
      source: "demo",
    };
    s.transactions.unshift(tx);
    saveDemoState(s);
    return { ok: true, txHash: tx.hash, source: "demo" };
  }

  async authorizeAgent(_caller: string, agent: string, maxPerCallUgnot: number, dailyCapUgnot: number): Promise<TxResult> {
    const s = loadDemoState();
    const existing = s.agents.find((a) => a.address === agent);
    if (existing) {
      existing.maxPerCallUgnot = maxPerCallUgnot;
      existing.dailyCapUgnot = dailyCapUgnot;
      existing.status = "active";
      existing.lastError = undefined;
    } else {
      s.agents.unshift({
        id: `ag-${Date.now()}`,
        name: `Agent-${agent.slice(2, 7)}`,
        address: agent,
        status: "active",
        maxPerCallUgnot,
        dailyCapUgnot,
        spentTodayUgnot: 0,
        totalCalls: 0,
        source: "demo",
      });
    }
    saveDemoState(s);
    return { ok: true, txHash: fakeHash(), source: "demo" };
  }

  async revokeAgent(_caller: string, agent: string): Promise<TxResult> {
    const s = loadDemoState();
    const target = s.agents.find((a) => a.address === agent);
    if (target) target.status = "revoked";
    saveDemoState(s);
    return { ok: true, txHash: fakeHash(), source: "demo" };
  }

  async registerProvider(caller: string, name: string, priceUgnot: number): Promise<TxResult> {
    const s = loadDemoState();
    if (s.providers.some((p) => p.name === name)) {
      return { ok: false, error: "Provider name already registered", source: "demo" };
    }
    s.providers.unshift({
      name,
      address: caller,
      pricePerUnitUgnot: priceUgnot,
      totalCalls: 0,
      pendingEarningsUgnot: 0,
      claimedEarningsUgnot: 0,
      services: [],
      source: "demo",
    });
    saveDemoState(s);
    return { ok: true, txHash: fakeHash(), source: "demo" };
  }

  async claimEarnings(): Promise<TxResult> {
    const s = loadDemoState();
    const target = s.providers[0];
    if (!target || target.pendingEarningsUgnot <= 0) {
      return { ok: false, error: "No pending earnings to claim", source: "demo" };
    }
    const amt = target.pendingEarningsUgnot;
    target.claimedEarningsUgnot += amt;
    target.pendingEarningsUgnot = 0;
    s.transactions.unshift({
      id: `tx-${Date.now()}`,
      hash: fakeHash(),
      type: "provider_payout",
      provider: target.name,
      amountUgnot: amt,
      timestamp: new Date().toISOString(),
      status: "confirmed",
      blockHeight: 1488,
      source: "demo",
    });
    saveDemoState(s);
    return { ok: true, txHash: fakeHash(), source: "demo" };
  }
}
