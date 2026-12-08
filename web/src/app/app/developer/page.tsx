"use client";

import { useState } from "react";
import { CheckCircle2, Play } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

const TEN_STEPS = [
  { step: 1, actor: "User", title: "Deposit GNOT", detail: "User calls Deposit() with GNOT attached into prepaid escrow." },
  { step: 2, actor: "User", title: "Authorize Agent", detail: "User sets MaxPerCall and DailyCap for an agent address." },
  { step: 3, actor: "Agent", title: "Discover Paid Tool", detail: "Agent selects a paid MCP tool or REST API endpoint." },
  { step: 4, actor: "Agent", title: "Request Service", detail: "Agent sends initial request without a callID receipt." },
  { step: 5, actor: "Provider", title: "HTTP 402 Challenge", detail: "Provider returns 402 with provider address, amount, unique callID, and service info." },
  { step: 6, actor: "MCP Bridge", title: "Submit Charge()", detail: "Bridge calls Tollbooth.Charge(owner, provider, units, callID) on-chain." },
  { step: 7, actor: "Contract", title: "Validate Guardrails", detail: "Contract checks authorization, balance, MaxPerCall, DailyCap, and replay callID." },
  { step: 8, actor: "Contract", title: "Settle On-chain", detail: "Debits owner escrow, credits provider earnings, records Receipt." },
  { step: 9, actor: "Provider", title: "Verify IsPaid()", detail: "Provider queries Tollbooth.IsPaid(provider, callID, amount) directly on Gno.land." },
  { step: 10, actor: "Provider", title: "Release Content", detail: "Only after on-chain verification succeeds, provider returns the protected response." },
];

export default function DeveloperPage() {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Developer Portal</h1>
        <p className="text-xs text-muted">
          Integrate Gno smart contracts, HTTP 402 Paywall SDK, and the Tollbooth MCP Bridge.
        </p>
      </div>

      {/* Interactive 10-step Payment Flow */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Core HTTP 402 Payment Flow (10 Steps)</CardTitle>
            <p className="text-xs text-muted mt-0.5">
              Payment is verified on-chain before protected content is released.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setActiveStep((s) => (s >= 10 ? 1 : s + 1))}
          >
            <Play className="h-3.5 w-3.5" /> Next Step ({activeStep}/10)
          </Button>
        </CardHeader>
        <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {TEN_STEPS.map((s) => {
            const done = s.step < activeStep;
            const current = s.step === activeStep;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`text-left rounded-md border p-3 transition-colors cursor-pointer ${
                  current
                    ? "border-primary bg-primary/5"
                    : done
                      ? "border-emerald-500/30 bg-emerald-500/[0.03]"
                      : "border-border bg-surface"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-semibold text-primary">STEP {s.step}</span>
                  {done ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Badge>{s.actor}</Badge>}
                </div>
                <div className="mt-1.5 text-xs font-semibold">{s.title}</div>
                <p className="mt-1 text-[11px] text-muted leading-snug">{s.detail}</p>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Packages & Realms */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="font-mono text-xs">p/&lt;ns&gt;/meter</CardTitle>
            <Badge variant="emerald">Reusable Package</Badge>
          </CardHeader>
          <CardContent className="text-xs text-muted space-y-2">
            <p>Core metering ledger: `Account`, `Allowance`, `Deposit`, `Withdraw`, `Charge`, `IsPaid`, and anti-replay `callID` receipts.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-mono text-xs">r/&lt;ns&gt;/tollbooth</CardTitle>
            <Badge variant="emerald">Application Realm</Badge>
          </CardHeader>
          <CardContent className="text-xs text-muted space-y-2">
            <p>Prepaid escrow vault, agent authorization, provider registration, settlement, `ClaimEarnings()`, and `Render()` SVG dashboard.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-mono text-xs">r/&lt;ns&gt;/premiumprompts</CardTitle>
            <Badge variant="outline">Composability Demo</Badge>
          </CardHeader>
          <CardContent className="text-xs text-muted space-y-2">
            <p>Example consumer realm importing `p/&lt;ns&gt;/meter` to sell prompt unlocks with its own independent ledger instance.</p>
          </CardContent>
        </Card>
      </div>

      {/* Code Snippets */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-border bg-surface-subtle px-4 py-2.5 text-xs font-medium">
            Paywall SDK (Provider Side — 5 Lines)
          </div>
          <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed">
{`import { Chain, paywall } from "./bridge/src/index";

const guard = paywall({
  chain: new Chain(),
  provider: "market",
  pricePerUnit: 10_000n, // 0.01 GNOT
  service: "market-summary",
});

// Returns 402 until Tollbooth.IsPaid() is true on Gno.land
const res = await guard(req, () => Response.json(payload));`}
          </pre>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-border bg-surface-subtle px-4 py-2.5 text-xs font-medium">
            MCP Bridge Configuration (`claude_desktop_config.json`)
          </div>
          <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed">
{`{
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
}`}
          </pre>
        </Card>
      </div>
    </div>
  );
}
