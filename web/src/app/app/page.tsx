"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { CallsBarChart, ChartLegend, SpendAreaChart } from "@/components/charts/spend-charts";
import {
  AgentStatusBadge,
  Amount,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Meter,
  PageHeader,
  TxStatusBadge,
  buttonClasses,
} from "@/components/ui/primitives";
import { cn, formatGnot, formatUtcTime, shortAddr } from "@/lib/utils";

const TX_LABEL: Record<string, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  agent_payment: "Agent payment",
  provider_payout: "Provider payout",
};

export default function OverviewPage() {
  const { mode, demoState, liveBalanceUgnot, liveRenderSvg, status, address, refresh, refreshing } = useApp();

  const balanceUgnot = mode === "live" ? liveBalanceUgnot : demoState.balanceUgnot;
  const totalSpentUgnot = demoState.transactions
    .filter((t) => t.type === "agent_payment" && t.status === "confirmed")
    .reduce((acc, t) => acc + t.amountUgnot, 0);
  const totalCalls = demoState.agents.reduce((acc, a) => acc + a.totalCalls, 0);
  const activeAgents = demoState.agents.filter((a) => a.status === "active").length;
  const totalDailyCap = demoState.agents.reduce((acc, a) => acc + a.dailyCapUgnot, 0);
  const totalDailySpent = demoState.agents.reduce((acc, a) => acc + a.spentTodayUgnot, 0);
  const budgetPct = totalDailyCap > 0 ? Math.round((totalDailySpent / totalDailyCap) * 100) : 0;

  // Agents closest to their daily limit first: that is what needs attention.
  const agentsByPressure = [...demoState.agents].sort(
    (a, b) => b.spentTodayUgnot / (b.dailyCapUgnot || 1) - a.spentTodayUgnot / (a.dailyCapUgnot || 1),
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description="Your prepaid balance, how close each agent is to its daily limit, and the latest payments."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={refresh} disabled={refreshing}>
              <RefreshCw aria-hidden="true" className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
              {refreshing ? "Refreshing" : "Refresh"}
            </Button>
            <Link href="/app/wallet" className={buttonClasses("primary", "sm")}>
              Deposit GNOT
            </Link>
          </>
        }
      />

      {/* Balance is the focal point: every agent call draws from it. */}
      <Card className="grid lg:grid-cols-[1.3fr_2fr]">
        <div className="flex flex-col justify-between gap-6 border-b border-border p-5 lg:border-b-0 lg:border-r">
          <div>
            <p className="text-sm text-muted">Prepaid balance</p>
            {balanceUgnot === null ? (
              <div className="mt-2">
                <p className="text-2xl font-semibold tracking-tight">Unavailable</p>
                <p className="mt-1 text-[13px] text-muted">
                  {refreshing ? "Reading balance from the node." : "The node did not return a balance for this address."}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-4xl font-semibold tracking-[-0.03em]">
                <Amount value={formatGnot(balanceUgnot)} />
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="font-mono text-muted">{shortAddr(address)}</span>
            <Badge variant={mode === "live" ? "success" : "warning"}>
              {mode === "live" ? "Read from chain" : "Demo data"}
            </Badge>
          </div>
        </div>

        <dl className="grid grid-cols-2 divide-border sm:grid-cols-3 sm:divide-x">
          <div className="p-5">
            <dt className="text-sm text-muted">Settled spend</dt>
            <dd className="mt-2 text-xl font-semibold">
              <Amount value={formatGnot(totalSpentUgnot)} />
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-sm text-muted">Paid calls</dt>
            <dd className="mt-2 font-mono text-xl font-semibold tabular-nums">{totalCalls.toLocaleString("en-US")}</dd>
          </div>
          <div className="col-span-2 border-t border-border p-5 sm:col-span-1 sm:border-t-0">
            <dt className="text-sm text-muted">Spent today, all agents</dt>
            <dd className="mt-2 space-y-2">
              <p className="font-mono text-xl font-semibold tabular-nums">
                {budgetPct}%<span className="ml-1 font-sans text-sm font-normal text-muted">of daily limits</span>
              </p>
              <Meter pct={budgetPct} label="Share of combined daily limits spent today" />
              <p className="text-xs text-muted tabular-nums">
                {formatGnot(totalDailySpent)} of {formatGnot(totalDailyCap)} GNOT · {activeAgents} of{" "}
                {demoState.agents.length} agents active
              </p>
            </dd>
          </div>
        </dl>
      </Card>

      {mode === "live" && (
        <Card>
          <CardHeader>
            <CardTitle>On-chain dashboard</CardTitle>
            <span className="font-mono text-xs text-muted">Render(&quot;u/{shortAddr(address)}&quot;)</span>
          </CardHeader>
          <CardContent>
            {liveRenderSvg ? (
              <div className="overflow-x-auto rounded-md border border-border bg-[#14110f] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={liveRenderSvg}
                  alt="Balance and receipts rendered by the Tollbooth realm"
                  width={720}
                  height={320}
                  className="h-auto max-w-full"
                />
              </div>
            ) : (
              <EmptyState
                title={status.connected ? "Nothing rendered yet" : "Node not reachable"}
                detail={
                  status.connected
                    ? "The realm returned no SVG for this address. Make a deposit first."
                    : "Start gnodev on 127.0.0.1:26657 to see the realm's own render of your account."
                }
              />
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Agents by daily limit used</CardTitle>
            <Link href="/app/agents" className="text-[13px] text-muted hover:text-foreground">
              Manage agents
            </Link>
          </CardHeader>
          {agentsByPressure.length === 0 ? (
            <EmptyState
              title="No agents yet"
              detail="Authorize an agent address and give it a per-call and daily limit."
              action={
                <Link href="/app/agents" className={buttonClasses("secondary", "sm")}>
                  Authorize an agent
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {agentsByPressure.map((ag) => {
                const pct = ag.dailyCapUgnot > 0 ? Math.round((ag.spentTodayUgnot / ag.dailyCapUgnot) * 100) : 0;
                return (
                  <li key={ag.id} className="space-y-2 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{ag.name}</p>
                        <p className="font-mono text-xs text-muted">{shortAddr(ag.address)}</p>
                      </div>
                      <AgentStatusBadge status={ag.status} />
                    </div>
                    <Meter pct={pct} label={`${ag.name} daily limit used`} />
                    <div className="flex justify-between text-xs text-muted tabular-nums">
                      <span>{formatGnot(ag.spentTodayUgnot)} GNOT spent today</span>
                      <span>limit {formatGnot(ag.dailyCapUgnot)}</span>
                    </div>
                    {ag.lastError && <p className="text-xs text-danger">{ag.lastError}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Services your agents use</CardTitle>
            <Link href="/app/marketplace" className="text-[13px] text-muted hover:text-foreground">
              Marketplace
            </Link>
          </CardHeader>
          {demoState.services.length === 0 ? (
            <EmptyState title="No services listed" detail="Providers appear here once they register on-chain." />
          ) : (
            <ul className="divide-y divide-border">
              {demoState.services.map((svc) => (
                <li key={svc.id}>
                  <Link
                    href={`/app/marketplace/${svc.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-hover"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{svc.name}</p>
                      <p className="text-xs text-muted">{svc.totalCalls.toLocaleString("en-US")} calls</p>
                    </div>
                    <span className="shrink-0 text-[13px]">
                      <Amount value={formatGnot(svc.pricePerCallUgnot)} unit="/ call" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Latest payments</CardTitle>
          <Link href="/app/transactions" className="text-[13px] text-muted hover:text-foreground">
            All transactions
          </Link>
        </CardHeader>
        {demoState.transactions.length === 0 ? (
          <EmptyState title="No payments yet" detail="Deposits and agent payments show up here as they settle." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">What</th>
                  <th className="px-4 py-2 font-medium">Agent</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Tx</th>
                  <th className="px-4 py-2 text-right font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {demoState.transactions.slice(0, 6).map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-2.5">
                      <TxStatusBadge status={tx.status} />
                    </td>
                    <td className="px-4 py-2.5 font-medium">{tx.provider ?? TX_LABEL[tx.type] ?? tx.type}</td>
                    <td className="px-4 py-2.5 text-muted">{tx.agent ?? "-"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Amount value={formatGnot(tx.amountUgnot)} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-muted">{tx.hash.slice(0, 12)}</td>
                    <td className="px-4 py-2.5 text-right text-muted tabular-nums">{formatUtcTime(tx.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>GNOT spent per day</CardTitle>
            <span className="text-xs text-muted">Last 7 days</span>
          </CardHeader>
          <CardContent>
            <SpendAreaChart data={demoState.dailySeries} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Paid vs rejected calls per day</CardTitle>
            <ChartLegend
              items={[
                { label: "Paid", color: "var(--text)" },
                { label: "Rejected", color: "var(--danger)" },
              ]}
            />
          </CardHeader>
          <CardContent>
            <CallsBarChart data={demoState.dailySeries} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
