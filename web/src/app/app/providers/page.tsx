"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFormState } from "react-hook-form";
import { z } from "zod";
import { useApp } from "@/components/app-provider";
import {
  Amount,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Dialog,
  DialogActions,
  EmptyState,
  FieldError,
  Input,
  Label,
  PageHeader,
  Select,
} from "@/components/ui/primitives";
import { registerProviderSchema } from "@/lib/domain/schemas";
import { formatGnot, gnotToUgnot, shortAddr } from "@/lib/utils";

type ProviderFormValues = z.infer<typeof registerProviderSchema>;

export default function ProvidersPage() {
  const { mode, liveProviders, demoState, address, adapter, handleTxResult } = useApp();
  const [open, setOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const isLive = mode === "live";

  const form = useForm<ProviderFormValues>({
    resolver: zodResolver(registerProviderSchema) as never,
    defaultValues: { name: "", priceGnot: 0.02, category: "AI", description: "" },
  });
  const { errors, isSubmitting } = useFormState({ control: form.control });

  const totalPending = isLive
    ? liveProviders.reduce((a, p) => a + p.earnedUgnot, 0)
    : demoState.providers.reduce((a, p) => a + p.pendingEarningsUgnot, 0);
  const totalClaimed = isLive ? 0 : demoState.providers.reduce((a, p) => a + p.claimedEarningsUgnot, 0);
  const totalCalls = isLive
    ? liveProviders.reduce((a, p) => a + p.calls, 0)
    : demoState.providers.reduce((a, p) => a + p.totalCalls, 0);
  const providerCount = isLive ? liveProviders.length : demoState.providers.length;

  const onSubmit = async (vals: ProviderFormValues) => {
    const res = await adapter.registerProvider(address, vals.name, gnotToUgnot(vals.priceGnot));
    setOpen(false);
    form.reset();
    handleTxResult(res, `Registered ${vals.name}`);
  };

  const handleClaim = async () => {
    setClaiming(true);
    const res = await adapter.claimEarnings(address);
    setClaiming(false);
    handleTxResult(res, "Earnings claimed");
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Providers"
        description="Sell an API or MCP tool per call. Payments collect here as unclaimed earnings until you claim them to your wallet."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleClaim} disabled={claiming || (!isLive && totalPending === 0)}>
              {claiming ? "Claiming" : "Claim earnings"}
            </Button>
            <Button size="sm" onClick={() => setOpen(true)}>
              Register provider
            </Button>
          </>
        }
      />

      <Card className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-border">
        <div className="border-b border-r border-border p-5 lg:border-b-0 lg:border-r-0">
          <p className="text-sm text-muted">Ready to claim</p>
          <p className="mt-2 text-xl font-semibold text-paid">
            <Amount value={formatGnot(totalPending)} />
          </p>
        </div>
        <div className="border-b border-border p-5 lg:border-b-0">
          <p className="text-sm text-muted">Claimed</p>
          <p className="mt-2 text-xl font-semibold">
            <Amount value={formatGnot(totalClaimed)} />
          </p>
        </div>
        <div className="border-r border-border p-5 lg:border-r-0">
          <p className="text-sm text-muted">Earned, all time</p>
          <p className="mt-2 text-xl font-semibold">
            <Amount value={formatGnot(totalPending + totalClaimed)} />
          </p>
        </div>
        <div className="p-5">
          <p className="text-sm text-muted">Calls served</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums">{totalCalls.toLocaleString("en-US")}</p>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Registered providers</CardTitle>
        </CardHeader>
        {providerCount === 0 ? (
          <EmptyState
            title="No providers yet"
            detail="Register a handle and a price per call. Agents can pay you as soon as the transaction confirms."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="px-4 py-2 font-medium">Provider</th>
                  <th className="px-4 py-2 text-right font-medium">Price per unit</th>
                  <th className="px-4 py-2 text-right font-medium">Calls</th>
                  <th className="px-4 py-2 text-right font-medium">Unclaimed</th>
                  <th className="px-4 py-2 text-right font-medium">Claimed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLive
                  ? liveProviders.map((p) => (
                      <tr key={p.name}>
                        <td className="px-4 py-3">
                          <p className="font-mono font-medium">{p.name}</p>
                          <p className="font-mono text-xs text-muted">On-chain provider</p>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Amount value={formatGnot(p.priceUgnot)} />
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">{p.calls.toLocaleString("en-US")}</td>
                        <td className="px-4 py-3 text-right text-paid">
                          <Amount value={formatGnot(p.earnedUgnot)} />
                        </td>
                        <td className="px-4 py-3 text-right text-muted">—</td>
                      </tr>
                    ))
                  : demoState.providers.map((p) => (
                      <tr key={p.name}>
                        <td className="px-4 py-3">
                          <p className="font-mono font-medium">{p.name}</p>
                          <p className="font-mono text-xs text-muted">{shortAddr(p.address)}</p>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Amount value={formatGnot(p.pricePerUnitUgnot)} />
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">{p.totalCalls.toLocaleString("en-US")}</td>
                        <td className="px-4 py-3 text-right text-paid">
                          <Amount value={formatGnot(p.pendingEarningsUgnot)} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Amount value={formatGnot(p.claimedEarningsUgnot)} />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Register provider"
        description="Creates a provider record in the Tollbooth realm. Agents pay this handle when they call your service."
      >
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="prov-name">Handle</Label>
            <Input
              id="prov-name"
              placeholder="weather_oracle"
              className="font-mono"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(errors.name)}
              {...form.register("name")}
            />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="prov-price">Price per unit (GNOT)</Label>
              <Input id="prov-price" type="number" step="0.001" inputMode="decimal" aria-invalid={Boolean(errors.priceGnot)} {...form.register("priceGnot")} />
              <FieldError message={errors.priceGnot?.message} />
            </div>
            <div>
              <Label htmlFor="prov-cat">Category</Label>
              <Select id="prov-cat" {...form.register("category")}>
                <option value="Finance">Finance</option>
                <option value="Research">Research</option>
                <option value="AI">AI</option>
                <option value="Analytics">Analytics</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="prov-desc">What a call returns</Label>
            <Input
              id="prov-desc"
              placeholder="Hourly forecast for a city, as JSON"
              aria-invalid={Boolean(errors.description)}
              {...form.register("description")}
            />
            <FieldError message={errors.description?.message} />
          </div>
          <DialogActions>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Registering" : "Register provider"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
