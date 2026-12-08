import type { DataSource, NetworkMode } from "@/lib/domain/types";

export interface ChainStatus {
  mode: NetworkMode;
  connected: boolean;
  rpcUrl: string;
  chainId: string;
  namespace: string;
  realmPath: string;
  blockHeight?: number;
  error?: string;
}

export interface TxResult {
  ok: boolean;
  txHash?: string;
  error?: string;
  walletUnavailable?: boolean;
  gnokeyCommand?: string;
  source: DataSource;
}

export interface RenderResult {
  markdown: string;
  svgDataUri?: string;
  source: DataSource;
  error?: string;
}

export interface ChainAdapter {
  readonly mode: NetworkMode;
  getStatus(): Promise<ChainStatus>;
  getBalance(addr: string): Promise<{ ugnot: number; source: DataSource; error?: string }>;
  getAllowance(
    owner: string,
    agent: string,
  ): Promise<{ maxPerCall: number; dailyCap: number; spentToday: number; source: DataSource }>;
  getPrice(provider: string): Promise<{ ugnot: number; source: DataSource }>;
  isPaid(provider: string, callID: string, minAmount: number): Promise<{ paid: boolean; source: DataSource }>;
  renderDashboard(path: string): Promise<RenderResult>;

  deposit(caller: string, ugnot: number): Promise<TxResult>;
  withdraw(caller: string, ugnot: number): Promise<TxResult>;
  authorizeAgent(caller: string, agent: string, maxPerCallUgnot: number, dailyCapUgnot: number): Promise<TxResult>;
  revokeAgent(caller: string, agent: string): Promise<TxResult>;
  registerProvider(caller: string, name: string, priceUgnot: number): Promise<TxResult>;
  claimEarnings(caller: string): Promise<TxResult>;
}

export function buildGnokeyCommand(params: {
  pkgPath: string;
  func: string;
  args?: string[];
  send?: string;
  chainId: string;
  rpc: string;
  keyName?: string;
}): string {
  const argsPart = (params.args ?? []).map((a) => `-args "${a}"`).join(" ");
  const sendPart = params.send ? `-send ${params.send}` : "";
  const remote = params.rpc.replace(/^https?:\/\//, "");
  return [
    "gnokey maketx call",
    `-pkgpath ${params.pkgPath}`,
    `-func ${params.func}`,
    argsPart,
    sendPart,
    "-gas-fee 1000000ugnot",
    "-gas-wanted 50000000",
    "-broadcast",
    `-chainid ${params.chainId}`,
    `-remote ${remote}`,
    params.keyName ?? "test1",
  ]
    .filter(Boolean)
    .join(" ");
}
