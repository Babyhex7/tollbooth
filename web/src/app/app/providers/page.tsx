"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Coins, Plus, UserCheck } from "lucide-react";
import { useForm, useFormState } from "react-hook-form";
import { z } from "zod";
import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Dialog, Input, Label } from "@/components/ui/primitives";
import { registerProviderSchema } from "@/lib/domain/schemas";
import { formatGnot, gnotToUgnot, shortAddr } from "@/lib/utils";

type ProviderFormValues = z.infer<typeof registerProviderSchema>;

export default function ProvidersPage() {
  const { demoState, address, adapter, handleTxResult } = useApp();
  const [open, setOpen] = useState(false);

  const form = useForm<ProviderFormValues>({
    resolver: zodResolver(registerProviderSchema) as never,
    defaultValues: { name: "", priceGnot: 0.02, category: "AI", description: "" },
  });
  const { errors } = useFormState({ control: form.control });

  const totalPending = demoState.providers.reduce((a, p) => a + p.pendingEarningsUgnot, 0);
  const totalClaimed = demoState.providers.reduce((a, p) => a + p.claimedEarningsUgnot, 0);
  const totalCalls = demoState.providers.reduce((a, p) => a + p.totalCalls, 0);

  const onSubmit = async (vals: ProviderFormValues) => {
    const res = await adapter.registerProvider(address, vals.name, gnotToUgnot(vals.priceGnot));
    setOpen(false);
    form.reset();
    handleTxResult(res, `Registered provider "${vals.name}"`);
  };

  const handleClaim = async () => {
    const res = await adapter.claimEarnings(address);
    handleTxResult(res, "Claimed provider earnings");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Providers</h1>
          <p className="text-xs text-muted">
            Register APIs/MCP tools, configure per-unit pricing, and claim on-chain GNOT earnings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleClaim}>
            <Coins className="h-3.5 w-3.5" /> Claim Earnings
          </Button>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Register Provider
          </Button>
        </div>
      </div>

      {/* Provider metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold">
              {formatGnot(totalPending + totalClaimed)} GNOT
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Pending Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold text-primary">
              {formatGnot(totalPending)} GNOT
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Claimed Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold">{formatGnot(totalClaimed)} GNOT</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Total Calls Served</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold">{totalCalls.toLocaleString("en-US")}</div>
          </CardContent>
        </Card>
      </div>

      {/* Registered Providers */}
      <div className="grid gap-4 md:grid-cols-2">
        {demoState.providers.map((p) => (
          <Card key={p.name}>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="font-mono">{p.name}</CardTitle>
                  <div className="text-[11px] font-mono text-muted">{shortAddr(p.address)}</div>
                </div>
              </div>
              <Badge variant="emerald">{formatGnot(p.pricePerUnitUgnot)} GNOT/unit</Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-3 text-xs pt-2">
              <div>
                <div className="text-muted">Calls</div>
                <div className="font-mono font-semibold">{p.totalCalls}</div>
              </div>
              <div>
                <div className="text-muted">Pending</div>
                <div className="font-mono font-semibold text-primary">
                  {formatGnot(p.pendingEarningsUgnot)} GNOT
                </div>
              </div>
              <div>
                <div className="text-muted">Claimed</div>
                <div className="font-mono font-semibold">{formatGnot(p.claimedEarningsUgnot)} GNOT</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Register Provider Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Register API / MCP Provider"
        description="Creates an on-chain provider record on r/tollbooth."
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="prov-name">Provider Handle</Label>
            <Input id="prov-name" placeholder="e.g. weather_oracle" className="font-mono" {...form.register("name")} />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="prov-price">Price / Unit (GNOT)</Label>
              <Input id="prov-price" type="number" step="0.001" {...form.register("priceGnot")} />
              {errors.priceGnot && <p className="mt-1 text-xs text-red-600">{errors.priceGnot.message}</p>}
            </div>
            <div>
              <Label htmlFor="prov-cat">Category</Label>
              <select
                id="prov-cat"
                {...form.register("category")}
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm"
              >
                <option value="Finance">Finance</option>
                <option value="Research">Research</option>
                <option value="AI">AI</option>
                <option value="Analytics">Analytics</option>
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="prov-desc">Service Description</Label>
            <Input id="prov-desc" placeholder="What does this API/MCP tool return?" {...form.register("description")} />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Register Provider</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
