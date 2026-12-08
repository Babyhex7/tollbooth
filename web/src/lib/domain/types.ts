export type DataSource = "demo" | "on-chain";
export type NetworkMode = "demo" | "live";

export interface Agent {
  id: string;
  name: string;
  address: string;
  status: "active" | "revoked" | "limit_reached";
  maxPerCallUgnot: number;
  dailyCapUgnot: number;
  spentTodayUgnot: number;
  totalCalls: number;
  lastError?: string;
  source: DataSource;
}

export interface Service {
  id: string;
  name: string;
  provider: string;
  providerAddress: string;
  description: string;
  category: "Finance" | "Research" | "AI" | "Analytics";
  pricePerCallUgnot: number;
  availability: "99.9%" | "99.5%" | "Beta";
  paymentMethod: "HTTP 402 + Tollbooth";
  integrationType: "MCP + REST" | "REST API" | "MCP Tool";
  endpoint: string;
  totalCalls: number;
  exampleRequest: string;
  source: DataSource;
}

export interface ProviderProfile {
  name: string;
  address: string;
  pricePerUnitUgnot: number;
  totalCalls: number;
  pendingEarningsUgnot: number;
  claimedEarningsUgnot: number;
  services: string[];
  source: DataSource;
}

export type TxType = "deposit" | "withdrawal" | "agent_payment" | "provider_payout";
export type TxStatus = "confirmed" | "pending" | "rejected";

export interface Transaction {
  id: string;
  hash: string;
  type: TxType;
  agent?: string;
  agentAddress?: string;
  provider?: string;
  amountUgnot: number;
  callID?: string;
  timestamp: string;
  status: TxStatus;
  reason?: string;
  blockHeight?: number;
  source: DataSource;
}

export interface DailyPoint {
  date: string;
  spentGnot: number;
  calls: number;
  rejected: number;
}

export interface DemoStoreState {
  balanceUgnot: number;
  totalDepositedUgnot: number;
  totalWithdrawnUgnot: number;
  agents: Agent[];
  services: Service[];
  providers: ProviderProfile[];
  transactions: Transaction[];
  dailySeries: DailyPoint[];
}
