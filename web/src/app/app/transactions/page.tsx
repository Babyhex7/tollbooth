"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Badge, Card, CardContent, CardHeader, CardTitle, Dialog, Input } from "@/components/ui/primitives";
import type { Transaction } from "@/lib/domain/types";
import { formatGnot, formatUtcDate } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "deposit", label: "Deposit" },
  { id: "withdrawal", label: "Withdrawal" },
  { id: "agent_payment", label: "Agent payment" },
  { id: "provider_payout", label: "Provider payout" },
  { id: "rejected", label: "Failed transaction" },
] as const;

export default function TransactionsPage() {
  const { demoState } = useApp();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Transaction | null>(null);

  const list = demoState.transactions.filter((t) => {
    const matchFilter =
      filter === "all"
        ? true
        : filter === "rejected"
          ? t.status === "rejected"
          : t.type === filter;
    const q = query.toLowerCase();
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
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Transactions</h1>
        <p className="text-xs text-muted">
          Inspect deposits, withdrawals, HTTP 402 agent settlements, and guardrail rejections.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === f.id
                  ? "bg-primary text-primary-fg"
                  : "border border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <Input
            placeholder="Search hash, callID, provider..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Explorer</CardTitle>
          <Badge variant="outline">{list.length} items</Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-2 pr-4 font-medium">Tx Hash</th>
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Agent</th>
                <th className="py-2 pr-4 font-medium">Provider</th>
                <th className="py-2 pr-4 font-medium">Amount</th>
                <th className="py-2 pr-4 font-medium">Timestamp</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => setSelected(tx)}
                  className="hover:bg-surface-subtle/60 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 pr-4 font-mono">{tx.hash.slice(0, 16)}...</td>
                  <td className="py-2.5 pr-4 capitalize">{tx.type.replace("_", " ")}</td>
                  <td className="py-2.5 pr-4 text-muted">{tx.agent ?? "—"}</td>
                  <td className="py-2.5 pr-4">{tx.provider ?? "—"}</td>
                  <td className="py-2.5 pr-4 font-mono">{formatGnot(tx.amountUgnot)} GNOT</td>
                  <td className="py-2.5 pr-4 text-muted">{formatUtcDate(tx.timestamp)}</td>
                  <td className="py-2.5">
                    <Badge variant={tx.status === "confirmed" ? "emerald" : "danger"}>{tx.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Transaction Details"
        description={selected ? `Source: ${selected.source}` : undefined}
      >
        {selected && (
          <div className="space-y-3 text-xs">
            <div className="rounded-md border border-border bg-surface-subtle p-3.5 space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Tx Hash</span>
                <span className="font-mono break-all text-right">{selected.hash}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Type</span>
                <span className="capitalize font-medium">{selected.type.replace("_", " ")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Amount</span>
                <span className="font-mono font-semibold">{formatGnot(selected.amountUgnot)} GNOT</span>
              </div>
              {selected.callID && (
                <div className="flex justify-between">
                  <span className="text-muted">402 callID</span>
                  <span className="font-mono">{selected.callID}</span>
                </div>
              )}
              {selected.blockHeight && (
                <div className="flex justify-between">
                  <span className="text-muted">Block Height</span>
                  <span className="font-mono">#{selected.blockHeight}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Realm Reference</span>
                <span className="font-mono">gno.land/r/tollbooth/tollbooth</span>
              </div>
            </div>
            {selected.reason && (
              <div className="rounded-md border border-red-500/25 bg-red-500/5 p-3 text-red-700 dark:text-red-300">
                <strong>Rejection Reason:</strong> {selected.reason}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
