"use client";

import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { CallsBarChart, SpendAreaChart } from "@/components/charts/spend-charts";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { formatGnot } from "@/lib/utils";

export default function AnalyticsPage() {
  const { demoState } = useApp();
  const [range, setRange] = useState<"7d" | "3d">("7d");

  const series = range === "3d" ? demoState.dailySeries.slice(-3) : demoState.dailySeries;
  const totalCalls = series.reduce((a, b) => a + b.calls, 0);
  const totalRejected = series.reduce((a, b) => a + b.rejected, 0);
  const successRate =
    totalCalls + totalRejected > 0
      ? Math.round((totalCalls / (totalCalls + totalRejected)) * 100)
      : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Analytics</h1>
          <p className="text-xs text-muted">
            Agent spend velocity, provider earnings, and guardrail enforcement metrics.
          </p>
        </div>
        <div className="inline-flex rounded-md border border-border bg-surface p-0.5 text-xs">
          {(["7d", "3d"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded px-3 py-1 font-medium cursor-pointer ${
                range === r ? "bg-primary text-primary-fg" : "text-muted hover:text-foreground"
              }`}
            >
              Last {r === "7d" ? "7 days" : "3 days"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Payment Success Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold text-primary">{successRate}%</div>
            <p className="text-[11px] text-muted">{totalRejected} guardrail rejections blocked</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Total Calls ({range})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold">{totalCalls}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Total Spent ({range})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold">
              {series.reduce((a, b) => a + b.spentGnot, 0).toFixed(2)} GNOT
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spending Over Time</CardTitle>
            <Badge variant="outline">GNOT</Badge>
          </CardHeader>
          <CardContent>
            <SpendAreaChart data={series} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Calls per Day vs Guardrail Rejections</CardTitle>
            <Badge variant="outline">Count</Badge>
          </CardHeader>
          <CardContent>
            <CallsBarChart data={series} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spending by Agent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoState.agents.map((a) => (
              <div key={a.id} className="flex items-center justify-between text-xs border-b border-border pb-2 last:border-0">
                <div>
                  <div className="font-medium">{a.name}</div>
                  <div className="text-muted">{a.totalCalls} calls</div>
                </div>
                <div className="font-mono font-semibold">{formatGnot(a.spentTodayUgnot)} GNOT today</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Provider Earnings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoState.providers.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-xs border-b border-border pb-2 last:border-0">
                <div>
                  <div className="font-mono font-medium">{p.name}</div>
                  <div className="text-muted">{p.totalCalls} calls served</div>
                </div>
                <div className="font-mono font-semibold text-primary">
                  {formatGnot(p.pendingEarningsUgnot + p.claimedEarningsUgnot)} GNOT
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
