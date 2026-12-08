"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  Code2,
  Copy,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Store,
  Sun,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Badge, Button } from "@/components/ui/primitives";
import { cn, shortAddr } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/wallet", label: "Wallet", icon: Wallet },
  { href: "/app/agents", label: "AI Agents", icon: Bot },
  { href: "/app/marketplace", label: "Marketplace", icon: Store },
  { href: "/app/providers", label: "Providers", icon: UserCheck },
  { href: "/app/transactions", label: "Transactions", icon: Activity },
  { href: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/app/developer", label: "Developer", icon: Code2 },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

function SidebarLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 space-y-0.5 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary dark:bg-primary/15"
                : "text-muted hover:bg-surface-subtle hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    mode,
    setMode,
    theme,
    toggleTheme,
    address,
    walletConnected,
    connectWallet,
    status,
    lastGnokeyCmd,
    clearGnokeyCmd,
    notify,
  } = useApp();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-border bg-surface">
        <div className="flex h-14 items-center gap-2 border-b border-border px-5">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-fg">
              T
            </span>
            <span>Tollbooth</span>
          </Link>
          <Badge variant="outline" className="ml-auto text-[10px]">
            Gno.land
          </Badge>
        </div>
        <SidebarLinks pathname={pathname} />
        <div className="border-t border-border p-4 text-xs text-muted">
          <div className="font-medium text-foreground">One Balance. Every Agent.</div>
          <div className="mt-0.5 font-mono text-[11px] truncate">{status.realmPath}</div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 flex w-64 flex-col border-r border-border bg-surface">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <span className="font-semibold">Tollbooth</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1 text-muted hover:text-foreground"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 lg:px-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-md p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div
              className="inline-flex rounded-md border border-border bg-surface-subtle p-0.5 text-xs shrink-0"
              role="group"
              aria-label="Network mode"
            >
              <button
                type="button"
                onClick={() => setMode("demo")}
                className={cn(
                  "rounded px-2.5 py-1 font-medium whitespace-nowrap transition-colors cursor-pointer",
                  mode === "demo" ? "bg-surface text-foreground shadow-xs" : "text-muted hover:text-foreground",
                )}
              >
                Demo<span className="hidden sm:inline"> mode</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("live")}
                className={cn(
                  "rounded px-2.5 py-1 font-medium whitespace-nowrap transition-colors cursor-pointer",
                  mode === "live" ? "bg-surface text-foreground shadow-xs" : "text-muted hover:text-foreground",
                )}
              >
                Live<span className="hidden sm:inline"> (Gno RPC)</span>
              </button>
            </div>

            <Badge variant={status.connected ? "emerald" : "danger"} className="hidden sm:inline-flex">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  status.connected ? "bg-emerald-500" : "bg-red-500",
                )}
              />
              {mode === "demo"
                ? "Demo Sandbox"
                : status.connected
                  ? `Chain: ${status.chainId} #${status.blockHeight ?? 0}`
                  : "RPC Offline"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={connectWallet}>
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  walletConnected ? "bg-emerald-500" : "bg-amber-500",
                )}
              />
              <span className="font-mono text-xs">{shortAddr(address)}</span>
              <span className="hidden md:inline text-muted">
                {walletConnected ? "(Connected)" : mode === "demo" ? "(Demo)" : "(Connect Adena)"}
              </span>
            </Button>
          </div>
        </header>

        {/* Honest data source banner */}
        {mode === "demo" ? (
          <div className="border-b border-amber-500/25 bg-amber-500/5 px-4 py-1.5 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2 lg:px-6">
            <span>
              <strong>Demo data</strong> — Simulated balances & transactions stored locally. Switch to{" "}
              <button
                type="button"
                onClick={() => setMode("live")}
                className="underline font-medium cursor-pointer"
              >
                Live (Gno RPC)
              </button>{" "}
              for verified on-chain reads.
            </span>
          </div>
        ) : !status.connected ? (
          <div className="border-b border-red-500/25 bg-red-500/5 px-4 py-2 text-xs text-red-700 dark:text-red-300 lg:px-6">
            <strong>Live RPC unreachable</strong> ({status.rpcUrl}): {status.error}. Start{" "}
            <code className="font-mono">gnodev</code> or switch to Demo mode.
          </div>
        ) : null}

        {/* gnokey CLI fallback banner when Adena is absent */}
        {lastGnokeyCmd && (
          <div className="border-b border-border bg-surface-subtle px-4 py-2.5 text-xs lg:px-6 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-medium text-foreground">
                Wallet extension absent — broadcast directly with <code className="font-mono">gnokey</code>:
              </div>
              <code className="mt-1 block truncate font-mono text-[11px] text-muted">
                {lastGnokeyCmd}
              </code>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(lastGnokeyCmd);
                  notify("Command copied", undefined, "success");
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
              <Button size="sm" variant="ghost" onClick={clearGnokeyCmd}>
                Dismiss
              </Button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
