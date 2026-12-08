import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Coins,
  FileCheck2,
  ShieldCheck,
  Store,
  Zap,
} from "lucide-react";
import { TollboothLogo } from "@/components/brand/logo";
import { HeroSimulator } from "@/components/landing/hero-simulator";
import { Badge, Button, Card, CardContent } from "@/components/ui/primitives";

const FEATURES = [
  {
    icon: Coins,
    title: "Unified Prepaid Escrow",
    desc: "Fund one GNOT balance on-chain. Eliminate corporate cards, billing portals, and per-vendor API keys.",
  },
  {
    icon: ShieldCheck,
    title: "Contract-Enforced Guardrails",
    desc: "Bound every agent with strict MaxPerCall and DailyCap limits enforced directly by the smart contract.",
  },
  {
    icon: Zap,
    title: "Atomic 402 Settlement",
    desc: "HTTP 402 challenge -> Charge() -> IsPaid() verification ensures providers never serve unpaid calls.",
  },
  {
    icon: Store,
    title: "Instant API Monetization",
    desc: "Register any REST endpoint or MCP tool on-chain and withdraw accumulated GNOT earnings anytime.",
  },
  {
    icon: FileCheck2,
    title: "Replay-Safe Receipts",
    desc: "Every call settles against a unique callID with live SVG telemetry rendered directly from Gno.land.",
  },
  {
    icon: Bot,
    title: "Native MCP Bridge",
    desc: "Drop-in MCP server handles 402 payment challenges automatically so IDE and LLM agents pay seamlessly.",
  },
];

const STEPS = [
  { num: "01", title: "Deposit GNOT", desc: "Fund your prepaid escrow vault once on Gno.land." },
  { num: "02", title: "Authorize Agent", desc: "Assign MaxPerCall and DailyCap spending guardrails." },
  { num: "03", title: "Call Paid Tool", desc: "Agent requests an API or MCP tool and gets HTTP 402." },
  { num: "04", title: "Settle On-Chain", desc: "Bridge submits Charge(); contract enforces all limits." },
  { num: "05", title: "Verify & Serve", desc: "Provider confirms IsPaid() on-chain and releases data." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <TollboothLogo showTag />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted">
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
          <div className="flex items-center gap-2.5">
            <Link href="/app" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">
                Dashboard
              </Button>
            </Link>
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
              <Badge variant="emerald">Pay-per-Call Payment Rail on Gno.land</Badge>
              <h1 className="text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl leading-[1.08]">
                Give Your AI Agents the Power to Pay.
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed">
                A programmable payment rail for autonomous AI agents. Deposit once, authorize your
                agents with strict spending caps, and settle APIs and MCP tools per call.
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
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted">
                <span className="font-mono text-foreground font-medium">
                  One Balance. Every Agent. Pay Per Call.
                </span>
                <span>·</span>
                <span>HTTP 402 + MCP Compatible</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroSimulator />
            </div>
          </div>
        </section>

        {/* Problem & Solution */}
        <section id="product" className="border-y border-border bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-7 space-y-3.5">
              <Badge variant="outline">The Bottleneck</Badge>
              <h2 className="text-xl font-semibold tracking-tight">
                Autonomous software can&apos;t use legacy billing
              </h2>
              <ul className="space-y-2.5 text-sm text-muted">
                <li>• AI agents cannot complete KYC, hold credit cards, or manage vendor accounts.</li>
                <li>• Hardcoding API keys across dozens of tools breaks autonomy and security.</li>
                <li>• Micro-pricing ($0.01/call) is unviable on traditional card payment rails.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-primary/25 bg-primary/[0.03] p-7 space-y-3.5">
              <Badge variant="emerald">The Tollbooth Rail</Badge>
              <h2 className="text-xl font-semibold tracking-tight">
                Prepaid metering with on-chain guardrails
              </h2>
              <ul className="space-y-2.5 text-sm text-foreground">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>One shared GNOT balance covers every authorized agent and paid tool.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Contract-enforced per-call & daily caps stop runaway spend before it settles.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Trustless HTTP 402 flow verifies every callID on-chain prior to delivery.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <Badge variant="outline">Settlement Lifecycle</Badge>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight">How Tollbooth Works</h2>
            <p className="mt-2 text-sm text-muted">
              Every API call settles atomically between your prepaid vault and the provider&apos;s claimable balance.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((st) => (
              <Card key={st.num} className="p-5">
                <div className="font-mono text-xs font-semibold text-primary">{st.num}</div>
                <div className="mt-2.5 text-sm font-semibold">{st.title}</div>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">{st.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Core Features */}
        <section className="border-t border-border bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8">
              <Badge variant="outline">Capabilities</Badge>
              <h2 className="mt-2.5 text-2xl font-semibold tracking-tight">
                Built for Autonomous Commerce
              </h2>
            </div>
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
                any Gno realm (demonstrated by <code className="font-mono text-foreground">r/premiumprompts</code>),
                or gate REST and MCP endpoints in minutes with our TypeScript HTTP 402 paywall.
              </p>
              <div className="pt-1">
                <Link href="/app/developer">
                  <Button variant="outline" size="sm">
                    <Code2 className="h-4 w-4" /> Read Developer Docs
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7">
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-surface-subtle px-4 py-2.5 text-xs font-mono text-muted">
                  <span>provider-paywall.ts</span>
                  <span>5 lines · HTTP 402</span>
                </div>
                <pre className="overflow-x-auto bg-[#101816] p-5 text-xs font-mono leading-relaxed text-[#E3ECE8]">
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
          <div className="flex items-center gap-3">
            <TollboothLogo />
            <span>· One Balance. Every Agent. Pay Per Call.</span>
          </div>
          <div className="flex items-center gap-6">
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
