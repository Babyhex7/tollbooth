"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyPoint } from "@/lib/domain/types";

const axisTick = { fontSize: 12, fill: "var(--muted)" };

const tooltipProps = {
  cursor: { fill: "var(--hover)", stroke: "var(--border-strong)" },
  contentStyle: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    fontSize: "13px",
    color: "var(--text)",
    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
  },
  labelStyle: { color: "var(--muted)", marginBottom: 4 },
};

function ChartEmpty() {
  return (
    <div className="flex h-56 items-center justify-center text-sm text-muted">
      No calls in this range yet.
    </div>
  );
}

export function SpendAreaChart({ data }: { data: DailyPoint[] }) {
  if (data.length === 0) return <ChartEmpty />;
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="date" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltipProps} />
          <Area
            type="monotone"
            dataKey="spentGnot"
            name="Spent (GNOT)"
            stroke="var(--text)"
            strokeWidth={1.75}
            fill="var(--text)"
            fillOpacity={0.06}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CallsBarChart({ data }: { data: DailyPoint[] }) {
  if (data.length === 0) return <ChartEmpty />;
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }} barGap={2}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="date" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltipProps} />
          <Bar dataKey="calls" name="Paid" fill="var(--text)" radius={[3, 3, 0, 0]} maxBarSize={22} />
          <Bar dataKey="rejected" name="Rejected" fill="var(--danger)" radius={[3, 3, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex items-center gap-3 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 rounded-sm" style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}
