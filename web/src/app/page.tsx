import Link from "next/link";
import { TollboothLogo } from "@/components/brand/logo";
import { HeroSimulator } from "@/components/landing/hero-simulator";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClasses } from "@/components/ui/primitives";

const FLOW = [
  { who: "Agent", what: "Calls a paid API or MCP tool" },
  { who: "Provider", what: "Answers 402 with a price and a callID" },
  { who: "Bridge", what: "Pays with Charge() on Gno.land" },
  { who: "Realm", what: "Checks both limits, then settles" },
  { who: "Provider", what: "Confirms IsPaid() and responds" },
];

const PAYWALL_SNIPPET = `import { Chain } from "./bridge/src/chain.ts";
import { paywall } from "./bridge/src/paywall.ts";

const guard = paywall({
  chain: new Chain(),
  provider: "market",
  pricePerUnit: 10_000n, // ugnot, 0.01 GNOT
  service: "market-summary",
});

export const fetch = (req: Request) =>
  guard(req, () => Response.json(data));`;

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" aria-label="Tollbooth home" className="rounded-md">
            <TollboothLogo />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 text-sm md:flex">
            <a href="#how" className="rounded-md px-3 py-2 text-muted transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#who" className="rounded-md px-3 py-2 text-muted transition-colors hover:text-foreground">
              Agents and providers
            </a>
            <a href="#code" className="rounded-md px-3 py-2 text-muted transition-colors hover:text-foreground">
              Code
            </a>
            <Link href="/app/developer" className="rounded-md px-3 py-2 text-muted transition-colors hover:text-foreground">
              Docs
            </Link>
          </nav>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Link href="/app" className={buttonClasses("primary", "sm")}>
              Open dashboard
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* Hero: the headline says the whole product in one line; the inspector proves it. */}
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 sm:pt-24">
          <div className="max-w-3xl">
            <p className="font-mono text-[13px] text-muted">Pay-per-call payments on Gno.land</p>
            <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-6xl">
              Let your agents pay per call, inside limits you set.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Fund one GNOT balance, give each agent a per-call limit and a daily limit, and let it pay for APIs and MCP
              tools as it uses them. Every payment settles on-chain before the provider answers.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/app" className={buttonClasses("primary", "lg")}>
                Try it with demo data
              </Link>
              <Link href="/app/developer" className={buttonClasses("secondary", "lg")}>
                Read the integration guide
              </Link>
            </div>
          </div>

          <div className="mt-16">
            <HeroSimulator />
            <p className="mt-3 text-[13px] text-muted">
              One paid call, as the three messages it actually sends. Click through them.
            </p>
          </div>
        </section>

        {/* The problem, in prose, beside its heading. */}
        <section className="border-t border-border">
          <div className="mx-auto grid max-w-6xl gap-6 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.03em]">
              API keys and card billing were built for people, not agents.
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-muted">
              <p>
                An agent can&apos;t open a vendor account, pass KYC, or hold a credit card. So today it borrows yours,
                through an API key pasted into its config, with no limit on what it spends.
              </p>
              <p>
                A $0.01 call also doesn&apos;t survive card fees. Tollbooth moves both problems on-chain: one prepaid
                balance pays every provider, and the contract, not the agent, decides whether a payment is allowed.
              </p>
            </div>
          </div>
        </section>

        {/* The flow as a ledger line: five real steps, in order. */}
        <section id="how" className="scroll-mt-16 border-t border-border bg-surface-subtle">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.03em]">How a call gets paid</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Nothing is served on trust. The provider checks the chain for a receipt matching its own callID before it
              returns a byte.
            </p>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
              {FLOW.map((s, i) => (
                <li key={s.what} className="bg-surface p-5">
                  <p className="font-mono text-xs text-muted">
                    {String(i + 1).padStart(2, "0")} · {s.who}
                  </p>
                  <p className="mt-6 text-[15px] font-medium leading-snug">{s.what}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[13px] text-muted">
              If a payment breaks a limit, step 4 rejects it, no GNOT moves, and the provider never answers.
            </p>
          </div>
        </section>

        {/* Two audiences, two different jobs. */}
        <section id="who" className="scroll-mt-16 border-t border-border">
          <div className="mx-auto grid max-w-6xl md:grid-cols-2">
            <div className="border-b border-border px-5 py-16 sm:px-8 md:border-b-0 md:border-r md:pr-12">
              <p className="font-mono text-[13px] text-muted">If you run agents</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">Set a budget once. Stop checking.</h3>
              <ul className="mt-6 space-y-3 text-[15px] leading-relaxed">
                <li>One deposit covers every agent and every provider.</li>
                <li>Each agent gets its own per-call and daily limit, enforced by the realm.</li>
                <li>Revoke an agent and its next payment fails, immediately.</li>
                <li className="text-muted">Rejected calls show up in Transactions with the contract&apos;s reason.</li>
              </ul>
              <Link href="/app/agents" className={`${buttonClasses("secondary", "md")} mt-8`}>
                See agent limits
              </Link>
            </div>
            <div className="px-5 py-16 sm:px-8 md:pl-12">
              <p className="font-mono text-[13px] text-muted">If you sell an API or MCP tool</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">Charge per call without accounts.</h3>
              <ul className="mt-6 space-y-3 text-[15px] leading-relaxed">
                <li>Register a handle and a price. No signup flow, no invoices.</li>
                <li>Wrap your handler with the paywall and it answers 402 until paid.</li>
                <li>Each callID is served once, so a receipt can&apos;t be replayed.</li>
                <li className="text-muted">Earnings collect on-chain until you claim them.</li>
              </ul>
              <Link href="/app/providers" className={`${buttonClasses("secondary", "md")} mt-8`}>
                See provider earnings
              </Link>
            </div>
          </div>
        </section>

        <section id="code" className="scroll-mt-16 border-t border-border bg-surface-subtle">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.03em]">Put a price on an endpoint</h2>
              <p className="mt-4 leading-relaxed text-muted">
                The paywall takes a web-standard Request and returns a Response. Requests without a paid callID get a
                402. Paid ones reach your handler.
              </p>
              <p className="mt-4 leading-relaxed text-muted">
                On-chain, the ledger lives in <code className="font-mono text-[0.9em] text-foreground">p/meter</code>, a
                package any Gno realm can import. <code className="font-mono text-[0.9em] text-foreground">r/premiumprompts</code>{" "}
                uses it with its own ledger.
              </p>
              <Link href="/app/developer" className={`${buttonClasses("secondary", "md")} mt-8`}>
                Read the integration guide
              </Link>
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-surface">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="font-mono text-xs text-muted">provider.ts</span>
                <span className="font-mono text-xs text-muted">TypeScript</span>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed">{PAYWALL_SNIPPET}</pre>
            </div>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em]">No wallet needed to look around.</h2>
              <p className="mt-2 max-w-xl text-muted">
                The dashboard opens with demo data in your browser. Deposit, authorize an agent, and watch a call get
                rejected at its limit. Switch to Live when your gnodev node is up.
              </p>
            </div>
            <Link href="/app" className={buttonClasses("primary", "lg")}>
              Open dashboard
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <TollboothLogo />
            <span>One balance. Every agent. Pay per call.</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/app" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link href="/app/marketplace" className="hover:text-foreground">
              Marketplace
            </Link>
            <Link href="/app/developer" className="hover:text-foreground">
              Docs
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
