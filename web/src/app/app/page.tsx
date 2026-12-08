"use client";

import Link from "next/link";
import { ArrowUpRight, Bot, Coins, RefreshCw, ShieldAlert, Zap } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { CallsBarChart, SpendAreaChart } from "@/components/charts/spend-charts";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { formatGnot, formatUtcTime, shortAddr } from "@/lib/utils";

export default function OverviewPage() {
  const { mode, demoState, liveBalanceUgnot, liveRenderSvg, status, address, refresh } = useApp();

  const balanceUgnot = mode === "live" ? (liveBalanceUgnot ?? 0) : demoState.balanceUgnot;
  const totalSpentUgnot = demoState.transactions
    .filter((t) => t.type === "agent_payment" && t.status === "confirmed")
    .reduce((acc, t) => acc + t.amountUgnot, 0);
  const totalCalls = demoState.agents.reduce((acc, a) => acc + a.totalCalls, 0);
  const activeAgents = demoState.agents.filter((a) => a.status === "active").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
          <p className="text-xs text-muted">
            Prepaid escrow, autonomous agent activity, and provider settlement telemetry.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Link href="/app/wallet">
            <Button size="sm">Deposit GNOT</Button>
          </Link>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Total Balance</CardTitle>
            <Coins className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">{formatGnot(balanceUgnot)} GNOT</div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
              <Badge variant={mode === "live" ? "emerald" : "warning"}>
                {mode === "live" ? "On-chain" : "Demo data"}
              </Badge>
              <span>{shortAddr(address)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Total Spent</CardTitle>
            <Zap className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">{formatGnot(totalSpentUgnot)} GNOT</div>
            <p className="mt-1 text-[11px] text-muted">Across {demoState.services.length} integrated providers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Total API Calls</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">{totalCalls}</div>
            <p className="mt-1 text-[11px] text-muted">Settled via HTTP 402 + Charge()</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Active Agents</CardTitle>
            <Bot className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">
              {activeAgents} / {demoState.agents.length}
            </div>
            <p className="mt-1 text-[11px] text-muted">1 agent paused at daily cap</p>
          </CardContent>
        </Card>
      </div>

      {/* Live On-chain Render SVG when in Live mode */}
      {mode === "live" && (
        <Card>
          <CardHeader>
            <CardTitle>Live On-Chain `gnoweb` Dashboard (`Render(&quot;u/{shortAddr(address)}&quot;)`)</CardTitle>
            <Badge variant={status.connected ? "emerald" : "danger"}>
              {status.connected ? "Verified On-chain SVG" : "RPC Offline"}
            </Badge>
          </CardHeader>
          <CardContent>
            {liveRenderSvg ? (
              <div className="overflow-x-auto rounded-md border border-border bg-[#14110f] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={liveRenderSvg} alt="On-chain Tollbooth SVG Dashboard" className="max-w-full h-auto" />
              </div>
            ) : (
              <p className="text-xs text-muted">
                {status.connected
                  ? "No SVG returned for this address yet."
                  : "Connect a local gnodev node at 127.0.0.1:26657 to render the live contract SVG."}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Balance Overview + Charts */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Spending Over Time (GNOT)</CardTitle>
            <Badge variant="outline">Last 7 days</Badge>
          </CardHeader>
          <CardContent>
            <SpendAreaChart data={demoState.dailySeries} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Daily API Calls & Guardrail Rejections</CardTitle>
            <Badge variant="outline">402 Settlements</Badge>
          </CardHeader>
          <CardContent>
            <CallsBarChart data={demoState.dailySeries} />
          </CardContent>
        </Card>
      </div>

      {/* Active Agents + Popular Providers */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Active AI Agents</CardTitle>
            <Link href="/app/agents" className="text-xs text-primary hover:underline">
              Manage agents
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoState.agents.map((ag) => {
              const pct = Math.min(100, Math.round((ag.spentTodayUgnot / ag.dailyCapUgnot) * 100));
              return (
                <div key={ag.id} className="rounded-md border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium">{ag.name}</div>
                      <div className="font-mono text-[11px] text-muted">{shortAddr(ag.address)}</div>
                    </div>
                    <Badge
                      variant={
                        ag.status === "active"
                          ? "emerald"
                          : ag.status === "limit_reached"
                            ? "danger"
                            : "outline"
                      }
                    >
                      {ag.status === "limit_reached" ? "Cap Reached" : ag.status}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-muted">
                      <span>Daily spend: {formatGnot(ag.spentTodayUgnot)} GNOT</span>
                      <span>Cap: {formatGnot(ag.dailyCapUgnot)} GNOT</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className={ag.status === "limit_reached" ? "h-full bg-red-500" : "h-full bg-primary"}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  {ag.lastError && (
                    <div className="flex items-center gap-1.5 text-[11px] text-red-600 dark:text-red-400">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>{ag.lastError}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Popular Providers</CardTitle>
            <Link href="/app/marketplace" className="text-xs text-primary hover:underline">
              Browse marketplace
            </Link>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {demoState.services.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/app/marketplace/${svc.id}`}
                  className="flex items-center justify-between py-3 hover:bg-surface-subtle/60 px-2 rounded transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium">{svc.name}</div>
                    <div className="text-xs text-muted">
                      {svc.category} · {svc.integrationType}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-xs font-medium text-primary">
                      {formatGnot(svc.pricePerCallUgnot)} GNOT/call
                    </div>
                    <div className="text-[11px] text-muted">{svc.totalCalls} calls</div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <Link href="/app/transactions" className="text-xs text-primary hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-2 pr-4 font-medium">Tx Hash</th>
                <th className="py-2 pr-4 font-medium">Provider / Type</th>
                <th className="py-2 pr-4 font-medium">Agent</th>
                <th className="py-2 pr-4 font-medium">Amount</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {demoState.transactions.slice(0, 5).map((tx) => (
                <tr key={tx.id}>
                  <td className="py-2.5 pr-4 font-mono">{tx.hash.slice(0, 14)}...</td>
                  <td className="py-2.5 pr-4 font-medium">{tx.provider ?? tx.type}</td>
                  <td className="py-2.5 pr-4 text-muted">{tx.agent ?? "—"}</td>
                  <td className="py-2.5 pr-4 font-mono">{formatGnot(tx.amountUgnot)} GNOT</td>
                  <td className="py-2.5 pr-4">
                    <Badge
                      variant={
                        tx.status === "confirmed"
                          ? "emerald"
                          : tx.status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {tx.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 text-muted">{formatUtcTime(tx.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
