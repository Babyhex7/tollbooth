"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

// The three messages of one paid call, as the bridge and paywall actually exchange them.
const STAGES = [
  {
    id: "challenge",
    tab: "402 challenge",
    status: { code: "402", tone: "warning" as const },
    caption: "The provider refuses to answer until it is paid, and names its price.",
    code: `HTTP/1.1 402 Payment Required
x-tollbooth-call-id: tb-mxeqrr9v-67c49321

{
  "error": "payment_required",
  "provider": { "name": "market" },
  "amount": "10000",
  "callID": "tb-mxeqrr9v-67c49321",
  "realm": "gno.land/r/tollbooth/tollbooth"
}`,
    checks: [
      { label: "Prepaid balance", value: "14.85 GNOT" },
      { label: "Per-call limit", value: "0.01 of 0.10 GNOT" },
    ],
  },
  {
    id: "charge",
    tab: "Charge on Gno",
    status: { code: "tx", tone: "neutral" as const },
    caption: "The bridge pays on-chain. The realm checks both limits before moving any GNOT.",
    code: `// r/tollbooth, signed by the agent key
Charge(
  owner:    "g1jg8m...vsqf5",
  provider: "market",
  units:    1,
  callID:   "tb-mxeqrr9v-67c49321",
)
// debits 10,000 ugnot, credits market, stores a receipt`,
    checks: [
      { label: "Daily limit", value: "0.46 of 2.00 GNOT" },
      { label: "callID", value: "not used before" },
    ],
  },
  {
    id: "release",
    tab: "200 OK",
    status: { code: "200", tone: "paid" as const },
    caption: "The provider asks the chain, not the agent, whether it was paid. Then it answers.",
    code: `await chain.isPaid("market", "tb-mxeqrr9v-67c49321", 10_000n)
// true

HTTP/1.1 200 OK

{ "service": "market-summary", "gnot_usd": 0.42 }`,
    checks: [
      { label: "IsPaid()", value: "true" },
      { label: "Served", value: "once for this callID" },
    ],
  },
];

const TONE = {
  warning: "bg-warning-bg text-warning",
  neutral: "bg-surface-subtle text-muted border border-border",
  paid: "bg-paid-bg text-paid",
};

export function HeroSimulator() {
  const [active, setActive] = useState(0);
  const stage = STAGES[active];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_0_var(--border),0_24px_64px_-24px_rgba(0,0,0,0.18)]">
      <div role="tablist" aria-label="Stages of one paid call" className="flex overflow-x-auto border-b border-border">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            id={`tab-${s.id}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls={`panel-${s.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const next = (i + (e.key === "ArrowRight" ? 1 : STAGES.length - 1)) % STAGES.length;
                setActive(next);
                document.getElementById(`tab-${STAGES[next].id}`)?.focus();
              }
            }}
            className={cn(
              "relative flex h-11 shrink-0 items-center gap-2 px-4 text-[13px] font-medium transition-colors",
              active === i ? "text-foreground" : "text-muted hover:text-foreground",
            )}
          >
            <span className="font-mono text-xs text-muted">{i + 1}</span>
            {s.tab}
            {active === i && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 bg-foreground" />}
          </button>
        ))}
      </div>

      <div
        id={`panel-${stage.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${stage.id}`}
        className="grid md:grid-cols-[1.6fr_1fr]"
      >
        <pre className="min-h-[248px] overflow-x-auto border-b border-border bg-code p-5 font-mono text-[12.5px] leading-relaxed md:border-b-0 md:border-r">
          {stage.code}
        </pre>
        <div className="flex flex-col justify-between gap-5 p-5">
          <div>
            <span className={cn("inline-flex h-6 items-center rounded px-2 font-mono text-xs font-medium", TONE[stage.status.tone])}>
              {stage.status.code}
            </span>
            <p className="mt-3 text-sm leading-relaxed">{stage.caption}</p>
          </div>
          <dl className="divide-y divide-border rounded-md border border-border text-[13px]">
            {stage.checks.map((c) => (
              <div key={c.label} className="flex items-center justify-between gap-3 px-3 py-2">
                <dt className="text-muted">{c.label}</dt>
                <dd className="font-mono text-xs">{c.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
