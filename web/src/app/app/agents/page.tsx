"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, History, Plus, ShieldAlert, ShieldCheck, SlidersHorizontal, Trash2 } from "lucide-react";
import { useForm, useFormState } from "react-hook-form";
import { z } from "zod";
import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Dialog, Input, Label } from "@/components/ui/primitives";
import { authorizeAgentSchema } from "@/lib/domain/schemas";
import type { Agent } from "@/lib/domain/types";
import { formatGnot, gnotToUgnot, shortAddr } from "@/lib/utils";

type AuthFormValues = z.infer<typeof authorizeAgentSchema>;

export default function AgentsPage() {
  const { demoState, address, adapter, handleTxResult } = useApp();
  const [authOpen, setAuthOpen] = useState(false);
  const [confirmPolicy, setConfirmPolicy] = useState<AuthFormValues | null>(null);
  const [historyAgent, setHistoryAgent] = useState<Agent | null>(null);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authorizeAgentSchema) as never,
    defaultValues: {
      name: "",
      address: "",
      maxPerCallGnot: 0.05,
      dailyCapGnot: 1,
    },
  });
  const { errors } = useFormState({ control: form.control });

  const openForEdit = (ag?: Agent) => {
    setConfirmPolicy(null);
    if (ag) {
      form.reset({
        name: ag.name,
        address: ag.address,
        maxPerCallGnot: ag.maxPerCallUgnot / 1_000_000,
        dailyCapGnot: ag.dailyCapUgnot / 1_000_000,
      });
    } else {
      form.reset({ name: "", address: "", maxPerCallGnot: 0.05, dailyCapGnot: 1 });
    }
    setAuthOpen(true);
  };

  const onValidate = (vals: AuthFormValues) => {
    setConfirmPolicy(vals);
  };

  const executeAuthorize = async () => {
    if (!confirmPolicy) return;
    const res = await adapter.authorizeAgent(
      address,
      confirmPolicy.address,
      gnotToUgnot(confirmPolicy.maxPerCallGnot),
      gnotToUgnot(confirmPolicy.dailyCapGnot),
    );
    setAuthOpen(false);
    setConfirmPolicy(null);
    handleTxResult(res, `Authorized ${confirmPolicy.name}`);
  };

  const handleRevoke = async (ag: Agent) => {
    const res = await adapter.revokeAgent(address, ag.address);
    handleTxResult(res, `Revoked ${ag.name}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">AI Agents</h1>
          <p className="text-xs text-muted">
            Configure contract-enforced MaxPerCall and DailyCap spending guardrails.
          </p>
        </div>
        <Button size="sm" onClick={() => openForEdit()}>
          <Plus className="h-3.5 w-3.5" /> Authorize Agent
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {demoState.agents.map((ag) => {
          const pct = Math.min(100, Math.round((ag.spentTodayUgnot / ag.dailyCapUgnot) * 100));
          return (
            <Card key={ag.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="truncate">{ag.name}</CardTitle>
                    <div className="font-mono text-[11px] text-muted">{shortAddr(ag.address)}</div>
                  </div>
                </div>
                <Badge
                  variant={
                    ag.status === "active"
                      ? "emerald"
                      : ag.status === "limit_reached"
                        ? "danger"
                        : "outline"
                  }
                >
                  {ag.status === "limit_reached" ? "Rejected (Cap)" : ag.status}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-surface-subtle p-2.5 text-xs">
                  <div>
                    <div className="text-muted text-[11px]">Max / Call</div>
                    <div className="font-mono font-medium">{formatGnot(ag.maxPerCallUgnot)} GNOT</div>
                  </div>
                  <div>
                    <div className="text-muted text-[11px]">Daily Cap</div>
                    <div className="font-mono font-medium">{formatGnot(ag.dailyCapUgnot)} GNOT</div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-muted">
                    <span>Spent today: {formatGnot(ag.spentTodayUgnot)} GNOT</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className={ag.status === "limit_reached" ? "h-full bg-red-500" : "h-full bg-primary"}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-muted">{ag.totalCalls} total paid calls</div>
                </div>

                {ag.lastError ? (
                  <div className="rounded-md border border-red-500/25 bg-red-500/5 p-2.5 text-[11px] text-red-700 dark:text-red-300 flex items-start gap-2">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{ag.lastError}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Spending guardrails active on-chain</span>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openForEdit(ag)}>
                    <SlidersHorizontal className="h-3.5 w-3.5" /> Limits
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setHistoryAgent(ag)} title="History">
                    <History className="h-3.5 w-3.5" />
                  </Button>
                  {ag.status !== "revoked" && (
                    <Button variant="ghost" size="sm" onClick={() => handleRevoke(ag)} title="Revoke">
                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Authorize / Edit Agent Dialog */}
      <Dialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title="Authorize AI Agent"
        description="Set strict per-call and daily spending caps enforced by the Tollbooth smart contract."
      >
        {!confirmPolicy ? (
          <form onSubmit={form.handleSubmit(onValidate)} className="space-y-4">
            <div>
              <Label htmlFor="ag-name">Agent Name</Label>
              <Input id="ag-name" placeholder="e.g. Researcher-Beta" {...form.register("name")} />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="ag-addr">Agent Wallet Address (Gno bech32)</Label>
              <Input id="ag-addr" placeholder="g1..." className="font-mono" {...form.register("address")} />
              {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="ag-max">Max Per Call (GNOT)</Label>
                <Input id="ag-max" type="number" step="0.001" {...form.register("maxPerCallGnot")} />
                {errors.maxPerCallGnot && (
                  <p className="mt-1 text-xs text-red-600">{errors.maxPerCallGnot.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="ag-cap">Daily Cap (GNOT)</Label>
                <Input id="ag-cap" type="number" step="0.01" {...form.register("dailyCapGnot")} />
                {errors.dailyCapGnot && (
                  <p className="mt-1 text-xs text-red-600">{errors.dailyCapGnot.message}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAuthOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Review Spending Policy</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-md border border-border bg-surface-subtle p-4 space-y-2 text-xs">
              <div className="font-semibold text-foreground">Spending Policy Summary</div>
              <div className="flex justify-between">
                <span className="text-muted">Agent</span>
                <span className="font-medium">{confirmPolicy.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Address</span>
                <span className="font-mono">{shortAddr(confirmPolicy.address)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Max Per Call</span>
                <span className="font-mono font-semibold">{confirmPolicy.maxPerCallGnot} GNOT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Daily Cap</span>
                <span className="font-mono font-semibold">{confirmPolicy.dailyCapGnot} GNOT</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmPolicy(null)}>
                Edit
              </Button>
              <Button onClick={executeAuthorize}>Confirm Authorization</Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Agent History Dialog */}
      <Dialog
        open={Boolean(historyAgent)}
        onClose={() => setHistoryAgent(null)}
        title={`Agent History — ${historyAgent?.name ?? ""}`}
        description={historyAgent?.address}
      >
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {demoState.transactions
            .filter((t) => t.agentAddress === historyAgent?.address || t.agent === historyAgent?.name)
            .map((tx) => (
              <div key={tx.id} className="rounded-md border border-border p-3 text-xs flex justify-between gap-3">
                <div>
                  <div className="font-medium">{tx.provider ?? tx.type}</div>
                  <div className="font-mono text-[11px] text-muted">{tx.callID ?? tx.hash.slice(0, 14)}</div>
                  {tx.reason && <div className="mt-1 text-red-600">{tx.reason}</div>}
                </div>
                <div className="text-right">
                  <div className="font-mono">{formatGnot(tx.amountUgnot)} GNOT</div>
                  <Badge variant={tx.status === "confirmed" ? "emerald" : "danger"} className="mt-1">
                    {tx.status}
                  </Badge>
                </div>
              </div>
            ))}
        </div>
      </Dialog>
    </div>
  );
}
