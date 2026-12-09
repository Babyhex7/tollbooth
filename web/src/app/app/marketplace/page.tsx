"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Amount, Badge, Button, Card, EmptyState, Input, PageHeader, Segmented } from "@/components/ui/primitives";
import { formatGnot } from "@/lib/utils";

const CATEGORIES = ["All", "Finance", "Research", "AI", "Analytics"] as const;
type Category = (typeof CATEGORIES)[number];

export default function MarketplacePage() {
  const { mode, liveProviders, demoState } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");

  const isLive = mode === "live";
  const q = query.trim().toLowerCase();

  const liveFiltered = liveProviders.filter((p) => !q || p.name.toLowerCase().includes(q));

  const filtered = demoState.services.filter((s) => {
    const matchCat = category === "All" || s.category === category;
    const matchText =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.provider.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  const shownCount = isLive ? liveFiltered.length : filtered.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketplace"
        description={
          isLive
            ? "Live providers registered on the Tollbooth realm on Gno.land. Agents pay the on-chain price per call."
            : "APIs and MCP tools that accept Tollbooth payments. Your agents pay the listed price for each call."
        }
        actions={isLive ? <Badge variant="success">Read from chain</Badge> : undefined}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" aria-hidden="true" />
          <label htmlFor="svc-search" className="sr-only">
            Search services
          </label>
          <Input
            id="svc-search"
            type="search"
            placeholder="Search APIs, MCP tools, providers"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {!isLive && (
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <Segmented
              label="Category"
              value={category}
              onChange={setCategory}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>
        )}
      </div>

      <Card>
        {shownCount === 0 ? (
          <EmptyState
            title="No services match"
            detail={
              isLive
                ? "No on-chain providers matched your search (or RPC is offline)."
                : query
                  ? `Nothing found for "${query}" in ${category === "All" ? "any category" : category}.`
                  : "No services in this category yet."
            }
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : isLive ? (
          <ul className="divide-y divide-border">
            {liveFiltered.map((prov) => (
              <li key={prov.name} className="grid gap-2 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-medium">{prov.name}</p>
                    <Badge variant="success">On-chain</Badge>
                    <Badge>HTTP 402</Badge>
                  </div>
                  <p className="mt-1 text-[13px] text-muted">
                    Verified Gno.land provider · total earned {formatGnot(prov.earnedUgnot)} GNOT
                  </p>
                </div>
                <div className="text-sm sm:text-right">
                  <Amount value={formatGnot(prov.priceUgnot)} unit="GNOT / unit" className="font-medium" />
                  <p className="text-xs text-muted tabular-nums">{prov.calls.toLocaleString("en-US")} calls served</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((svc) => (
              <li key={svc.id}>
                <Link
                  href={`/app/marketplace/${svc.id}`}
                  className="grid gap-2 px-4 py-4 transition-colors hover:bg-hover sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{svc.name}</p>
                      <Badge>{svc.category}</Badge>
                      <Badge>{svc.integrationType}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 max-w-2xl text-[13px] text-muted">{svc.description}</p>
                    <p className="mt-1 font-mono text-xs text-muted">by {svc.provider}</p>
                  </div>
                  <div className="text-sm sm:text-right">
                    <Amount value={formatGnot(svc.pricePerCallUgnot)} unit="GNOT / call" className="font-medium" />
                    <p className="text-xs text-muted tabular-nums">{svc.totalCalls.toLocaleString("en-US")} calls so far</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
