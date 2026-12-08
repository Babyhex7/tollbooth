"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Store } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from "@/components/ui/primitives";
import { formatGnot } from "@/lib/utils";

const CATEGORIES = ["All", "Finance", "Research", "AI", "Analytics"] as const;

export default function MarketplacePage() {
  const { demoState } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = demoState.services.filter((s) => {
    const matchCat = category === "All" || s.category === category;
    const q = query.toLowerCase();
    const matchText =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.provider.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Service Marketplace</h1>
        <p className="text-xs text-muted">
          Discover paid REST APIs and MCP tools accepting HTTP 402 + Tollbooth GNOT settlements.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <Input
            placeholder="Search APIs, MCP tools, providers..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === c
                  ? "bg-primary text-primary-fg"
                  : "border border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-xs text-muted">
          No services matched your filter. Try clearing the search query.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((svc) => (
            <Card key={svc.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Store className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle>{svc.name}</CardTitle>
                    <div className="text-[11px] text-muted font-mono">provider: {svc.provider}</div>
                  </div>
                </div>
                <Badge variant="emerald">{svc.category}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted leading-relaxed">{svc.description}</p>
                <div className="grid grid-cols-3 gap-2 rounded-md border border-border bg-surface-subtle p-2.5 text-[11px]">
                  <div>
                    <div className="text-muted">Price / Call</div>
                    <div className="font-mono font-semibold text-primary">
                      {formatGnot(svc.pricePerCallUgnot)} GNOT
                    </div>
                  </div>
                  <div>
                    <div className="text-muted">Integration</div>
                    <div className="font-medium">{svc.integrationType}</div>
                  </div>
                  <div>
                    <div className="text-muted">Uptime</div>
                    <div className="font-medium">{svc.availability}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-muted">{svc.paymentMethod}</span>
                  <Link
                    href={`/app/marketplace/${svc.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Inspect & Connect <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
