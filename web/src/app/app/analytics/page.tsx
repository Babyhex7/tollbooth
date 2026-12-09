"use client";

import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { CallsBarChart, ChartLegend, SpendAreaChart } from "@/components/charts/spend-charts";
import {
  Amount,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Meter,
  PageHeader,
  Segmented,
} from "@/components/ui/primitives";
import { formatGnot } from "@/lib/utils";

type Range = "7d" | "3d";

export default function AnalyticsPage() {
  const { demoState } = useApp();
  const [range, setRange] = useState<Range>("7d");

  const series = range === "3d" ? demoState.dailySeries.slice(-3) : demoState.dailySeries;
  const totalCalls = series.reduce((a, b) => a + b.calls, 0);
  const totalRejected = series.reduce((a, b) => a + b.rejected, 0);
  const totalSpent = series.reduce((a, b) => a + b.spentGnot, 0);
  const attempts = totalCalls + totalRejected;
  const rejectRate = attempts > 0 ? Math.round((totalRejected / attempts) * 100) : 0;

  const maxAgentSpend = Math.max(1, ...demoState.agents.map((a) => a.spentTodayUgnot));
  const providerTotals = demoState.providers
    .map((p) => ({ ...p, earned: p.pendingEarningsUgnot + p.claimedEarningsUgnot }))
    .sort((a, b) => b.earned - a.earned);
  const maxEarned = Math.max(1, ...providerTotals.map((p) => p.earned));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Where the money goes, and how often the contract stopped an agent from overspending."
        actions={
          <Segmented
            label="Date range"
            value={range}
            onChange={setRange}
            options={[
              { value: "7d", label: "Last 7 days" },
              { value: "3d", label: "Last 3 days" },
            ]}
          />
        }
      />

      <Card className="grid sm:grid-cols-3 sm:divide-x sm:divide-border">
        <div className="border-b border-border p-5 sm:border-b-0">
          <p className="text-sm text-muted">Spent</p>
          <p className="mt-2 text-xl font-semibold">
            <Amount value={totalSpent.toFixed(2)} />
          </p>
        </div>
        <div className="border-b border-border p-5 sm:border-b-0">
          <p className="text-sm text-muted">Paid calls</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums">{totalCalls.toLocaleString("en-US")}</p>
        </div>
        <div className="p-5">
          <p className="text-sm text-muted">Rejected by limits</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums">
            {totalRejected.toLocaleString("en-US")}
            <span className="ml-1.5 font-sans text-sm font-normal text-muted">{rejectRate}% of attempts</span>
          </p>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>GNOT spent per day</CardTitle>
          </CardHeader>
          <CardContent>
            <SpendAreaChart data={series} />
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
            <CallsBarChart data={series} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spent today, by agent</CardTitle>
          </CardHeader>
          {demoState.agents.length === 0 ? (
            <EmptyState title="No agents yet" detail="Spending per agent shows here once an agent makes a paid call." />
          ) : (
            <ul className="space-y-4 p-4">
              {demoState.agents.map((a) => (
                <li key={a.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="font-medium">{a.name}</span>
                    <Amount value={formatGnot(a.spentTodayUgnot)} />
                  </div>
                  <Meter pct={(a.spentTodayUgnot / maxAgentSpend) * 100} label={`${a.name} share of top agent spend`} isLimit={false} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Earned, by provider</CardTitle>
          </CardHeader>
          {providerTotals.length === 0 ? (
            <EmptyState title="No providers yet" detail="Earnings per provider show here after their first paid call." />
          ) : (
            <ul className="space-y-4 p-4">
              {providerTotals.map((p) => (
                <li key={p.name} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="font-mono font-medium">{p.name}</span>
                    <Amount value={formatGnot(p.earned)} />
                  </div>
                  <Meter pct={(p.earned / maxEarned) * 100} label={`${p.name} share of top provider earnings`} isLimit={false} />
                  <p className="text-xs text-muted tabular-nums">{p.totalCalls.toLocaleString("en-US")} calls served</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
