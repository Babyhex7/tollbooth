"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "@/components/app-provider";
import {
  Amount,
  Button,
  Card,
  DetailList,
  Dialog,
  EmptyState,
  Input,
  PageHeader,
  Segmented,
  TxStatusBadge,
} from "@/components/ui/primitives";
import type { Transaction } from "@/lib/domain/types";
import { formatGnot, formatUtcDate } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "agent_payment", label: "Agent payments" },
  { value: "deposit", label: "Deposits" },
  { value: "withdrawal", label: "Withdrawals" },
  { value: "provider_payout", label: "Payouts" },
  { value: "rejected", label: "Rejected" },
] as const;
type Filter = (typeof FILTERS)[number]["value"];

const TX_LABEL: Record<string, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  agent_payment: "Agent payment",
  provider_payout: "Provider payout",
};

export default function TransactionsPage() {
  const { demoState } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Transaction | null>(null);

  const list = demoState.transactions.filter((t) => {
    const matchFilter = filter === "all" ? true : filter === "rejected" ? t.status === "rejected" : t.type === filter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      t.hash.toLowerCase().includes(q) ||
      (t.provider ?? "").toLowerCase().includes(q) ||
      (t.agent ?? "").toLowerCase().includes(q) ||
      (t.callID ?? "").toLowerCase().includes(q);
    return matchFilter && matchQuery;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Every deposit, withdrawal, and agent payment, including the ones the contract rejected and why."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          <Segmented label="Transaction type" value={filter} onChange={setFilter} options={FILTERS} />
        </div>
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" aria-hidden="true" />
          <label htmlFor="tx-search" className="sr-only">
            Search transactions
          </label>
          <Input
            id="tx-search"
            type="search"
            placeholder="Search hash, callID, agent, provider"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        {list.length === 0 ? (
          <EmptyState
            title="No transactions match"
            detail={demoState.transactions.length === 0 ? "Make a deposit to see your first transaction." : "Try another type or clear the search."}
            action={
              demoState.transactions.length > 0 ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <caption className="sr-only">Transactions. Select a row to see its details.</caption>
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Type</th>
                  <th className="px-4 py-2 font-medium">Agent</th>
                  <th className="px-4 py-2 font-medium">Provider</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Tx</th>
                  <th className="px-4 py-2 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((tx) => (
                  <tr
                    key={tx.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`${TX_LABEL[tx.type] ?? tx.type}, ${formatGnot(tx.amountUgnot)} GNOT, ${tx.status}. Open details`}
                    onClick={() => setSelected(tx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(tx);
                      }
                    }}
                    className="transition-colors hover:bg-hover focus-visible:bg-hover"
                  >
                    <td className="px-4 py-2.5">
                      <TxStatusBadge status={tx.status} />
                    </td>
                    <td className="px-4 py-2.5 font-medium">{TX_LABEL[tx.type] ?? tx.type}</td>
                    <td className="px-4 py-2.5 text-muted">{tx.agent ?? "-"}</td>
                    <td className="px-4 py-2.5">{tx.provider ?? "-"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Amount value={formatGnot(tx.amountUgnot)} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-muted">{tx.hash.slice(0, 14)}</td>
                    <td className="px-4 py-2.5 text-right text-muted tabular-nums">{formatUtcDate(tx.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Transaction details"
        description={selected ? (selected.source === "on-chain" ? "Read from chain" : "Demo data") : undefined}
      >
        {selected && (
          <div className="space-y-3">
            <DetailList
              rows={[
                { label: "Status", value: <TxStatusBadge status={selected.status} /> },
                { label: "Type", value: TX_LABEL[selected.type] ?? selected.type },
                { label: "Amount", value: <Amount value={formatGnot(selected.amountUgnot)} /> },
                ...(selected.agent ? [{ label: "Agent", value: selected.agent }] : []),
                ...(selected.provider ? [{ label: "Provider", value: selected.provider }] : []),
                ...(selected.callID
                  ? [{ label: "callID", value: <span className="font-mono text-xs">{selected.callID}</span> }]
                  : []),
                ...(selected.blockHeight
                  ? [{ label: "Block", value: <span className="font-mono">#{selected.blockHeight}</span> }]
                  : []),
                { label: "Tx hash", value: <span className="font-mono text-xs">{selected.hash}</span> },
                { label: "Realm", value: <span className="font-mono text-xs">gno.land/r/tollbooth/tollbooth</span> },
              ]}
            />
            {selected.reason && (
              <div className="rounded-md bg-danger-bg px-3 py-2.5 text-[13px] text-danger">
                <p className="font-medium">Why it was rejected</p>
                <p className="mt-0.5 font-mono text-xs">{selected.reason}</p>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
