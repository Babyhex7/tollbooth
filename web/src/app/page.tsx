import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Coins,
  FileCheck2,
  Lock,
  ShieldCheck,
  Store,
  Zap,
} from "lucide-react";
import { Badge, Button, Card, CardContent } from "@/components/ui/primitives";

const FEATURES = [
  {
    icon: Coins,
    title: "Prepaid Wallet",
    desc: "Deposit GNOT once into an on-chain escrow ledger. No credit cards, no per-vendor API keys.",
  },
  {
    icon: ShieldCheck,
    title: "Agent Spending Controls",
    desc: "Enforce per-call limits and daily caps directly in the smart contract. Revoke any agent in one tx.",
  },
  {
    icon: Zap,
    title: "Pay-per-Call Settlement",
    desc: "HTTP 402 challenge -> Charge() -> IsPaid() on-chain verification before content is released.",
  },
  {
    icon: Store,
    title: "Provider Monetization",
    desc: "Register any REST API or MCP tool in minutes and claim accumulated GNOT earnings anytime.",
  },
  {
    icon: FileCheck2,
    title: "On-chain Transparency",
    desc: "Every receipt is keyed by a unique callID with built-in replay protection and gnoweb SVG telemetry.",
  },
  {
    icon: Bot,
    title: "MCP Compatibility",
    desc: "Drop-in MCP Bridge handles 402 challenges automatically so IDE and LLM agents pay seamlessly.",
  },
];

const STEPS = [
  { num: "01", title: "Deposit GNOT", desc: "Fund your prepaid balance once on Gno.land." },
  { num: "02", title: "Authorize Agent", desc: "Set MaxPerCall and DailyCap guardrails." },
  { num: "03", title: "Call Paid Tool", desc: "Agent requests an API or MCP tool, receives HTTP 402." },
  { num: "04", title: "Pay On-chain", desc: "Bridge submits Charge(); contract checks limits & callID." },
  { num: "05", title: "Receive Result", desc: "Provider verifies IsPaid() on-chain and returns data." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-fg">
              T
            </span>
            <span>Tollbooth</span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted">
            <a href="#product" className="hover:text-foreground transition-colors">
              Product
            </a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">
              How It Works
            </a>
            <a href="#developers" className="hover:text-foreground transition-colors">
              Developers
            </a>
            <Link href="/app/developer" className="hover:text-foreground transition-colors">
              Documentation
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/app">
              <Button size="sm">
                Launch App <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 lg:pt-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <Badge variant="emerald">Gno.land Payment Infrastructure · HTTP 402 + MCP</Badge>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl leading-[1.1]">
                Give Your AI Agents the Power to Pay.
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed">
                A programmable payment rail for autonomous AI agents. Deposit once, authorize your
                agents, and pay APIs and MCP tools automatically per call.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/app">
                  <Button size="lg">
                    Launch Dashboard <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/app/developer">
                  <Button size="lg" variant="outline">
                    Explore Documentation
                  </Button>
                </Link>
              </div>
              <p className="text-xs font-mono text-muted">
                One Balance. Every Agent. Pay Per Call.
              </p>
            </div>

            {/* Architecture Flow Visual */}
            <div className="lg:col-span-6">
              <Card className="p-6 bg-surface">
                <div className="flex items-center justify-between border-b border-border pb-3 mb-5">
                  <span className="text-xs font-medium text-muted">AUTONOMOUS SETTLEMENT TOPOLOGY</span>
                  <Badge variant="emerald">On-chain Verified</Badge>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-subtle p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">Autonomous AI Agent</div>
                        <div className="text-xs text-muted font-mono">MaxPerCall: 0.10 GNOT · DailyCap: 2.00</div>
                      </div>
                    </div>
                    <Badge>Authorized</Badge>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-muted">
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono text-primary font-medium">402 Challenge → Charge(callID)</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>

                  <div className="rounded-md border border-primary/30 bg-primary/5 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Lock className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold text-foreground">
                          Tollbooth Rail (`r/tollbooth` + `p/meter`)
                        </span>
                      </div>
                      <span className="font-mono text-xs text-primary">14.85 GNOT Escrow</span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-muted font-mono">
                      <div className="rounded bg-surface px-2 py-1 border border-border">✓ Allowance OK</div>
                      <div className="rounded bg-surface px-2 py-1 border border-border">✓ Replay Guard</div>
                      <div className="rounded bg-surface px-2 py-1 border border-border">✓ IsPaid() True</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    {[
                      { name: "Market Intel API", price: "0.01 GNOT" },
                      { name: "Premium Research", price: "0.05 GNOT" },
                      { name: "AI Translation", price: "0.02 GNOT" },
                      { name: "Data Analytics", price: "0.03 GNOT" },
                    ].map((svc) => (
                      <div
                        key={svc.name}
                        className="rounded-md border border-border bg-surface px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <span className="font-medium truncate">{svc.name}</span>
                        <span className="font-mono text-primary shrink-0">{svc.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Problem & Solution */}
        <section id="product" className="border-y border-border bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-background p-6 space-y-3">
              <Badge variant="outline">The Problem</Badge>
              <h2 className="text-xl font-semibold">Agents are blocked by legacy billing</h2>
              <ul className="space-y-2.5 text-sm text-muted">
                <li>• AI agents cannot sign up for accounts, complete KYC, or manage credit cards.</li>
                <li>• Managing separate API keys and monthly subscriptions per tool breaks autonomy.</li>
                <li>• Small API and MCP providers cannot monetize micro-calls due to gateway fees.</li>
              </ul>
            </div>
            <div className="rounded-lg border border-primary/25 bg-primary/[0.03] p-6 space-y-3">
              <Badge variant="emerald">The Tollbooth Solution</Badge>
              <h2 className="text-xl font-semibold">Programmable pay-per-call infrastructure</h2>
              <ul className="space-y-2.5 text-sm text-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>One prepaid GNOT balance shared across every authorized agent and tool.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Contract-enforced per-call & daily spending caps prevent runaway drain.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Trustless HTTP 402 flow: providers verify payment on-chain before serving.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <Badge variant="outline">Payment Lifecycle</Badge>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">How Tollbooth Works</h2>
            <p className="mt-2 text-sm text-muted">
              Every call is settled atomically between the user&apos;s prepaid escrow and the provider&apos;s claimable balance.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((st) => (
              <Card key={st.num} className="p-4">
                <div className="font-mono text-xs font-semibold text-primary">{st.num}</div>
                <div className="mt-2 text-sm font-semibold">{st.title}</div>
                <p className="mt-1 text-xs text-muted leading-relaxed">{st.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Core Features */}
        <section className="border-t border-border bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight mb-8">Built for Autonomous Commerce</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <Card key={f.title}>
                    <CardContent className="pt-5 space-y-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-semibold">{f.title}</h3>
                      <p className="text-xs text-muted leading-relaxed">{f.desc}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Developer Section */}
        <section id="developers" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="outline">Composable Infrastructure</Badge>
              <h2 className="text-2xl font-semibold tracking-tight">
                Reusable <code className="font-mono text-primary">p/meter</code> package & 5-line Paywall SDK
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Import <code className="font-mono text-foreground">gno.land/p/tollbooth/meter</code> into
                any Gno realm (like our <code className="font-mono text-foreground">r/premiumprompts</code>{" "}
                demo), or wrap existing REST/MCP endpoints with our TypeScript HTTP 402 paywall.
              </p>
              <Link href="/app/developer">
                <Button variant="outline" size="sm">
                  <Code2 className="h-4 w-4" /> Read Developer Docs
                </Button>
              </Link>
            </div>
            <div className="lg:col-span-7">
              <Card className="overflow-hidden">
                <div className="border-b border-border bg-surface-subtle px-4 py-2 text-xs font-mono text-muted">
                  provider-paywall.ts — 5 lines to monetize any API
                </div>
                <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-foreground">
{`import { Chain, paywall } from "tollbooth-bridge";

const guard = paywall({
  chain: new Chain(),
  provider: "market",
  pricePerUnit: 10_000n, // 0.01 GNOT
  service: "market-summary",
});

// Releases content ONLY after Tollbooth.IsPaid() verifies on-chain
export const fetch = (req: Request) => guard(req, () => Response.json(data));`}
                </pre>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-muted">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Tollbooth</span>
            <span>· One Balance. Every Agent. Pay Per Call.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/app" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link href="/app/marketplace" className="hover:text-foreground">
              Marketplace
            </Link>
            <Link href="/app/developer" className="hover:text-foreground">
              Developer Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
