"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    id: "challenge",
    label: "1. 402 Challenge",
    badge: "HTTP 402",
    title: "Provider requests per-call payment",
    code: `HTTP/1.1 402 Payment Required
x-tollbooth-call-id: tb-mxeqrr9v-67c49321

{
  "provider": "market",
  "amount": "10000",     // 0.01 GNOT
  "callID": "tb-mxeqrr9v-67c49321",
  "realm": "gno.land/r/tollbooth/tollbooth"
}`,
    checks: [
      { label: "Prepaid Escrow", value: "14.85 GNOT available" },
      { label: "MaxPerCall", value: "0.01 <= 0.10 GNOT ✓" },
    ],
  },
  {
    id: "charge",
    label: "2. On-Chain Charge",
    badge: "Gno Tx",
    title: "MCP Bridge settles atomically on Gno.land",
    code: `// r/tollbooth/tollbooth.Charge()
Charge(
  owner:    "g1jg8m...vsqf5",
  provider: "market",
  units:    1,
  callID:   "tb-mxeqrr9v-67c49321"
)
// -> Debits 10,000 ugnot · Credits provider · Logs receipt`,
    checks: [
      { label: "DailyCap", value: "0.46 / 2.00 GNOT ✓" },
      { label: "Replay Guard", value: "Unique callID ✓" },
    ],
  },
  {
    id: "verify",
    label: "3. Verified Release",
    badge: "200 OK",
    title: "Provider verifies IsPaid() before releasing data",
    code: `// Provider verifies directly via ABCI query
await chain.isPaid("market", "tb-mxeqrr9v-67c49321", 10_000n)
// => true

HTTP/1.1 200 OK
{ "service": "market-summary", "gnot_usd": 0.42, "settled": true }`,
    checks: [
      { label: "On-chain Proof", value: "IsPaid() == true ✓" },
      { label: "Settlement", value: "1 block · Trustless" },
    ],
  },
] as const;

export function HeroSimulator() {
  const [active, setActive] = useState(0);
  const stage = STAGES[active];

  return (
    <div className="rounded-xl border border-border bg-surface shadow-[0_8px_30px_rgba(16,24,22,0.06)] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface-subtle/70 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <Bot className="h-3.5 w-3.5 text-primary" />
          <span>Autonomous Payment Inspector</span>
        </div>
        <Badge variant="emerald">{stage.badge}</Badge>
      </div>

      {/* Stage selector */}
      <div className="grid grid-cols-3 border-b border-border bg-surface text-xs">
        {STAGES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActive(idx)}
            className={cn(
              "px-3 py-2.5 font-medium transition-colors border-b-2 text-center cursor-pointer",
              active === idx
                ? "border-primary text-primary bg-primary/[0.03]"
                : "border-transparent text-muted hover:text-foreground",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Stage body */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">{stage.title}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
            <Lock className="h-3 w-3 text-primary" /> p/meter
          </span>
        </div>

        <pre className="overflow-x-auto rounded-lg border border-border bg-[#101816] p-3.5 text-[11.5px] font-mono leading-relaxed text-[#E3ECE8]">
          {stage.code}
        </pre>

        <div className="grid grid-cols-2 gap-2.5">
          {stage.checks.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between rounded-md border border-border bg-surface-subtle/60 px-3 py-2 text-[11px]"
            >
              <span className="text-muted flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                {c.label}
              </span>
              <span className="font-mono font-medium text-foreground flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                {c.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
