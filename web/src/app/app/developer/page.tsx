"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardHeader, CardTitle, PageHeader } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const STEPS = [
  { actor: "Owner", title: "Deposit GNOT", detail: "The owner calls Deposit() with GNOT attached. It becomes the prepaid balance every agent draws from." },
  { actor: "Owner", title: "Authorize an agent", detail: "The owner sets a per-call limit (MaxPerCall) and a daily limit (DailyCap) for one agent address." },
  { actor: "Agent", title: "Pick a paid tool", detail: "The agent chooses a paid MCP tool or REST endpoint from the marketplace." },
  { actor: "Agent", title: "Call without payment", detail: "The first request goes out with no callID header." },
  { actor: "Provider", title: "Answer with 402", detail: "The provider replies 402 Payment Required with its address, the amount, a fresh callID, and the service name." },
  { actor: "Bridge", title: "Submit Charge()", detail: "The MCP bridge signs Charge(owner, provider, units, callID) on Gno.land for the agent." },
  { actor: "Contract", title: "Check the limits", detail: "The realm checks the agent is authorized, the balance covers it, both limits hold, and the callID is unused." },
  { actor: "Contract", title: "Settle", detail: "The realm debits the owner, credits the provider's unclaimed earnings, and stores a receipt under the callID." },
  { actor: "Provider", title: "Verify IsPaid()", detail: "The provider queries IsPaid(provider, callID, amount) on-chain instead of trusting the agent." },
  { actor: "Provider", title: "Return the result", detail: "Only after IsPaid() returns true does the provider send the response. Each callID is served once." },
];

const PACKAGES = [
  {
    path: "p/<ns>/meter",
    kind: "Package",
    body: "The metering ledger on its own: accounts, allowances, Deposit, Withdraw, Charge, IsPaid, and callID receipts that block replays. Import it into any realm.",
  },
  {
    path: "r/<ns>/tollbooth",
    kind: "Realm",
    body: "The deployed app: prepaid balances, agent authorization, provider registration, ClaimEarnings(), and a Render() that draws each account as SVG.",
  },
  {
    path: "r/<ns>/premiumprompts",
    kind: "Example realm",
    body: "Imports p/<ns>/meter with its own ledger to sell prompt unlocks. Shows the package works outside Tollbooth.",
  },
];

const PAYWALL_SNIPPET = `import { Chain } from "./bridge/src/chain.ts";
import { paywall } from "./bridge/src/paywall.ts";

const guard = paywall({
  chain: new Chain(),
  provider: "market",
  pricePerUnit: 10_000n, // ugnot, 0.01 GNOT
  service: "market-summary",
});

// Answers 402 until IsPaid() confirms the callID on Gno.land
const res = await guard(req, () => Response.json(payload));`;

const MCP_SNIPPET = `{
  "mcpServers": {
    "tollbooth": {
      "command": "npx",
      "args": ["tsx", "bridge/src/mcp.ts"],
      "env": {
        "GNO_RPC": "http://127.0.0.1:26657",
        "TOLLBOOTH_OWNER": "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5",
        "TOLLBOOTH_AGENT_KEY": "agent"
      }
    }
  }
}`;

function CodeCard({ title, file, code }: { title: string; file: string; code: string }) {
  const { notify } = useApp();
  const [copied, setCopied] = useState(false);
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          <p className="truncate font-mono text-xs text-muted">{file}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {
              notify("Couldn't copy", "Your browser blocked clipboard access. Select the code and copy it by hand.", "error");
            }
          }}
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </CardHeader>
      <pre className="overflow-x-auto bg-code p-4 font-mono text-[13px] leading-relaxed">{code}</pre>
    </Card>
  );
}

export default function DeveloperPage() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Developer docs"
        description="How one paid call moves from agent to provider, and the code to plug into each side."
      />

      <section aria-labelledby="flow-title">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="flow-title" className="text-base font-semibold">
            One paid call, step by step
          </h2>
          <Button variant="secondary" size="sm" onClick={() => setActive((s) => (s + 1) % STEPS.length)}>
            {active === STEPS.length - 1 ? "Start over" : "Next step"}
          </Button>
        </div>
        <Card className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <ol className="divide-y divide-border border-b border-border md:border-b-0 md:border-r">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={i === active ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] transition-colors",
                    i === active ? "bg-hover font-medium" : "text-muted hover:bg-hover hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "w-5 shrink-0 font-mono text-xs tabular-nums",
                      i < active ? "text-paid" : i === active ? "text-foreground" : "text-muted",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">{s.title}</span>
                  <span className="hidden text-xs text-muted sm:inline">{s.actor}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-col justify-between gap-6 p-5" aria-live="polite">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted">
                  Step {active + 1} of {STEPS.length}
                </span>
                <Badge>{step.actor}</Badge>
              </div>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.detail}</p>
            </div>
            <div className="flex gap-1" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s.title} className={cn("h-1 flex-1 rounded-full", i <= active ? "bg-foreground" : "bg-border")} />
              ))}
            </div>
          </div>
        </Card>
      </section>

      <section aria-labelledby="pkg-title">
        <h2 id="pkg-title" className="mb-3 text-base font-semibold">
          What is on-chain
        </h2>
        <Card>
          <ul className="divide-y divide-border">
            {PACKAGES.map((p) => (
              <li key={p.path} className="grid gap-1 px-4 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
                <div>
                  <p className="font-mono text-[13px] font-medium">{p.path}</p>
                  <p className="text-xs text-muted">{p.kind}</p>
                </div>
                <p className="text-[13px] leading-relaxed text-muted">{p.body}</p>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section aria-labelledby="code-title" className="space-y-3">
        <h2 id="code-title" className="text-base font-semibold">
          Plug it in
        </h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <CodeCard title="Charge for an endpoint" file="provider.ts" code={PAYWALL_SNIPPET} />
          <CodeCard title="Let an agent pay through MCP" file="claude_desktop_config.json" code={MCP_SNIPPET} />
        </div>
      </section>
    </div>
  );
}
