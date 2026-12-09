"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  BookOpen,
  LayoutDashboard,
  Menu,
  Server,
  Settings,
  Store,
  Wallet,
  X,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { TollboothLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, Segmented } from "@/components/ui/primitives";
import { cn, shortAddr } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }> };

// Grouped by what the user is doing: spending from their balance, selling a service, or integrating.
const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Account",
    items: [
      { href: "/app", label: "Overview", icon: LayoutDashboard },
      { href: "/app/wallet", label: "Wallet", icon: Wallet },
      { href: "/app/agents", label: "Agents", icon: Bot },
      { href: "/app/transactions", label: "Transactions", icon: Activity },
      { href: "/app/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Services",
    items: [
      { href: "/app/marketplace", label: "Marketplace", icon: Store },
      { href: "/app/providers", label: "Providers", icon: Server },
    ],
  },
  {
    label: "Resources",
    items: [
      { href: "/app/developer", label: "Developer docs", icon: BookOpen },
      { href: "/app/settings", label: "Settings", icon: Settings },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

function isActive(href: string, pathname: string) {
  return href === "/app" ? pathname === "/app" : pathname.startsWith(href);
}

function NetworkPanel() {
  const { mode, setMode, status } = useApp();
  const statusText =
    mode === "demo"
      ? "Local demo data"
      : status.connected
        ? `Chain: ${status.chainId} · block ${status.blockHeight ?? 0}`
        : "RPC Offline";
  return (
    <div className="space-y-2 border-t border-border p-3">
      <Segmented
        label="Network mode"
        value={mode}
        onChange={setMode}
        className="w-full [&>button]:flex-1"
        options={[
          { value: "demo", label: "Demo" },
          { value: "live", label: "Live" },
        ]}
      />
      <p className="flex items-center gap-1.5 px-1 text-xs text-muted">
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            mode === "demo" ? "bg-warning" : status.connected ? "bg-paid" : "bg-danger",
          )}
        />
        <span className="truncate">{statusText}</span>
      </p>
    </div>
  );
}

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Dashboard" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-2 text-xs font-medium text-muted">{group.label}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(item.href, pathname);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-md px-2 text-sm transition-colors",
                      active
                        ? "bg-hover font-medium text-foreground"
                        : "text-muted hover:bg-hover hover:text-foreground",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn("h-4 w-4 shrink-0", active ? "text-foreground" : "text-muted")}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const { mode, setMode, address, walletConnected, connectWallet, status, lastGnokeyCmd, clearGnokeyCmd, notify } =
    useApp();

  const current = ALL_ITEMS.find((i) => isActive(i.href, pathname));

  useEffect(() => {
    if (!mobileOpen) return;
    const trigger = menuButtonRef.current;
    drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus();
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-surface-subtle lg:flex">
        <div className="flex h-14 items-center px-5">
          <Link href="/" aria-label="Tollbooth home" className="rounded-md">
            <TollboothLogo />
          </Link>
        </div>
        <SidebarNav pathname={pathname} />
        <NetworkPanel />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setMobileOpen(false)} />
          <div
            ref={drawerRef}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface"
          >
            <div className="flex h-14 items-center justify-between px-4">
              <TollboothLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-foreground"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <SidebarNav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            <NetworkPanel />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-foreground lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <Link href="/app" className="hidden text-muted hover:text-foreground sm:inline">
                Dashboard
              </Link>
              <span aria-hidden="true" className="hidden text-border-strong sm:inline">
                /
              </span>
              <span className="truncate font-medium">{current?.label ?? "Dashboard"}</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button variant="secondary" size="sm" onClick={connectWallet} className="font-mono">
              <span
                aria-hidden="true"
                className={cn("h-1.5 w-1.5 rounded-full", walletConnected ? "bg-paid" : "bg-border-strong")}
              />
              {shortAddr(address)}
              <span className="sr-only">
                {walletConnected ? "wallet connected" : mode === "demo" ? "connect demo wallet" : "connect Adena wallet"}
              </span>
            </Button>
          </div>
        </header>

        {mode === "demo" ? (
          <div className="border-b border-border bg-warning-bg px-4 py-2 text-[13px] text-warning lg:px-8">
            You are looking at demo data stored in this browser.{" "}
            <button type="button" onClick={() => setMode("live")} className="font-medium underline underline-offset-2">
              Switch to Live
            </button>{" "}
            to read your balance from a Gno node.
          </div>
        ) : !status.connected ? (
          <div role="alert" className="border-b border-border bg-danger-bg px-4 py-2 text-[13px] text-danger lg:px-8">
            Can&apos;t reach the Gno RPC at <code className="font-mono">{status.rpcUrl}</code>
            {status.error ? ` (${status.error})` : ""}. Start <code className="font-mono">gnodev</code>, or{" "}
            <button type="button" onClick={() => setMode("demo")} className="font-medium underline underline-offset-2">
              go back to demo data
            </button>
            .
          </div>
        ) : null}

        {lastGnokeyCmd && (
          <div className="flex flex-col gap-2 border-b border-border bg-surface-subtle px-4 py-3 text-[13px] sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div className="min-w-0">
              <p className="font-medium">No wallet extension found. Run this with gnokey instead:</p>
              <code className="mt-1 block truncate font-mono text-xs text-muted">{lastGnokeyCmd}</code>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  navigator.clipboard.writeText(lastGnokeyCmd);
                  notify("Command copied", undefined, "success");
                }}
              >
                Copy command
              </Button>
              <Button size="sm" variant="ghost" onClick={clearGnokeyCmd}>
                Dismiss
              </Button>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
