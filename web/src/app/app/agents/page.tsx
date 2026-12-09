"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFormState } from "react-hook-form";
import { z } from "zod";
import { useApp } from "@/components/app-provider";
import {
  AgentStatusBadge,
  Amount,
  Button,
  Card,
  DetailList,
  Dialog,
  DialogActions,
  EmptyState,
  FieldError,
  Input,
  Label,
  Meter,
  PageHeader,
  TxStatusBadge,
} from "@/components/ui/primitives";
import { authorizeAgentSchema } from "@/lib/domain/schemas";
import type { Agent } from "@/lib/domain/types";
import { formatGnot, gnotToUgnot, shortAddr } from "@/lib/utils";

type AuthFormValues = z.infer<typeof authorizeAgentSchema>;

export default function AgentsPage() {
  const { demoState, address, adapter, handleTxResult } = useApp();
  const [authOpen, setAuthOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmPolicy, setConfirmPolicy] = useState<AuthFormValues | null>(null);
  const [historyAgent, setHistoryAgent] = useState<Agent | null>(null);
  const [revokeAgent, setRevokeAgent] = useState<Agent | null>(null);
  const [busy, setBusy] = useState(false);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authorizeAgentSchema) as never,
    defaultValues: { name: "", address: "", maxPerCallGnot: 0.05, dailyCapGnot: 1 },
  });
  const { errors } = useFormState({ control: form.control });

  const openForEdit = (ag?: Agent) => {
    setConfirmPolicy(null);
    setEditing(Boolean(ag));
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

  const executeAuthorize = async () => {
    if (!confirmPolicy) return;
    setBusy(true);
    const res = await adapter.authorizeAgent(
      address,
      confirmPolicy.address,
      gnotToUgnot(confirmPolicy.maxPerCallGnot),
      gnotToUgnot(confirmPolicy.dailyCapGnot),
    );
    setBusy(false);
    setAuthOpen(false);
    setConfirmPolicy(null);
    handleTxResult(res, `${editing ? "Updated limits for" : "Authorized"} ${confirmPolicy.name}`);
  };

  const executeRevoke = async () => {
    if (!revokeAgent) return;
    setBusy(true);
    const res = await adapter.revokeAgent(address, revokeAgent.address);
    setBusy(false);
    handleTxResult(res, `Revoked ${revokeAgent.name}`);
    setRevokeAgent(null);
  };

  const history = historyAgent
    ? demoState.transactions.filter((t) => t.agentAddress === historyAgent.address || t.agent === historyAgent.name)
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Agents"
        description="Each agent pays from your balance, but never more than its per-call limit or its daily limit. The contract enforces both."
        actions={
          <Button size="sm" onClick={() => openForEdit()}>
            Authorize agent
          </Button>
        }
      />

      <Card>
        {demoState.agents.length === 0 ? (
          <EmptyState
            title="No agents yet"
            detail="Add the Gno address your agent signs with, then set how much it may spend."
            action={
              <Button size="sm" variant="secondary" onClick={() => openForEdit()}>
                Authorize agent
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            <li
              aria-hidden="true"
              className="hidden grid-cols-[1.4fr_0.8fr_1.4fr_0.6fr_auto] gap-6 px-4 py-2 text-xs text-muted md:grid"
            >
              <span>Agent</span>
              <span>Per-call limit</span>
              <span>Daily limit used</span>
              <span className="text-right">Calls</span>
              <span className="w-[260px]" />
            </li>
            {demoState.agents.map((ag) => {
              const pct = ag.dailyCapUgnot > 0 ? Math.round((ag.spentTodayUgnot / ag.dailyCapUgnot) * 100) : 0;
              return (
                <li
                  key={ag.id}
                  className="grid gap-3 px-4 py-4 md:grid-cols-[1.4fr_0.8fr_1.4fr_0.6fr_auto] md:items-center md:gap-6"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">{ag.name}</p>
                      <AgentStatusBadge status={ag.status} />
                    </div>
                    <p className="font-mono text-xs text-muted">{shortAddr(ag.address)}</p>
                    {ag.lastError && <p className="mt-1 text-xs text-danger">{ag.lastError}</p>}
                  </div>
                  <div className="text-[13px]">
                    <span className="text-muted md:hidden">Per-call limit: </span>
                    <Amount value={formatGnot(ag.maxPerCallUgnot)} />
                  </div>
                  <div className="space-y-1.5">
                    <Meter pct={pct} label={`${ag.name} daily limit used`} />
                    <p className="text-xs text-muted tabular-nums">
                      {formatGnot(ag.spentTodayUgnot)} of {formatGnot(ag.dailyCapUgnot)} GNOT
                    </p>
                  </div>
                  <p className="font-mono text-[13px] tabular-nums md:text-right">
                    <span className="font-sans text-muted md:hidden">Calls: </span>
                    {ag.totalCalls.toLocaleString("en-US")}
                  </p>
                  <div className="flex flex-wrap gap-1.5 md:w-[260px] md:justify-end">
                    <Button variant="secondary" size="sm" onClick={() => openForEdit(ag)}>
                      Edit limits
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setHistoryAgent(ag)}>
                      History
                    </Button>
                    {ag.status !== "revoked" && (
                      <Button variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={() => setRevokeAgent(ag)}>
                        Revoke
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Dialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title={editing ? "Edit agent limits" : "Authorize agent"}
        description="The contract rejects any payment above the per-call limit, and any payment once the daily limit is used up."
      >
        {!confirmPolicy ? (
          <form onSubmit={form.handleSubmit((v) => setConfirmPolicy(v))} noValidate className="space-y-4">
            <div>
              <Label htmlFor="ag-name">Agent name</Label>
              <Input id="ag-name" placeholder="research-bot" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
              <FieldError message={errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="ag-addr">Agent wallet address</Label>
              <Input
                id="ag-addr"
                placeholder="g1..."
                className="font-mono"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={Boolean(errors.address)}
                {...form.register("address")}
              />
              <FieldError message={errors.address?.message} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="ag-max">Per-call limit (GNOT)</Label>
                <Input id="ag-max" type="number" step="0.001" inputMode="decimal" aria-invalid={Boolean(errors.maxPerCallGnot)} {...form.register("maxPerCallGnot")} />
                <FieldError message={errors.maxPerCallGnot?.message} />
              </div>
              <div>
                <Label htmlFor="ag-cap">Daily limit (GNOT)</Label>
                <Input id="ag-cap" type="number" step="0.01" inputMode="decimal" aria-invalid={Boolean(errors.dailyCapGnot)} {...form.register("dailyCapGnot")} />
                <FieldError message={errors.dailyCapGnot?.message} />
              </div>
            </div>
            <DialogActions>
              <Button variant="secondary" onClick={() => setAuthOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Review limits</Button>
            </DialogActions>
          </form>
        ) : (
          <div>
            <p className="mb-3 text-sm font-medium">Limits to sign</p>
            <DetailList
              rows={[
                { label: "Agent", value: confirmPolicy.name },
                { label: "Address", value: <span className="font-mono">{shortAddr(confirmPolicy.address)}</span> },
                { label: "Per-call limit", value: <Amount value={String(confirmPolicy.maxPerCallGnot)} /> },
                { label: "Daily limit", value: <Amount value={String(confirmPolicy.dailyCapGnot)} /> },
              ]}
            />
            <DialogActions>
              <Button variant="secondary" onClick={() => setConfirmPolicy(null)}>
                Back
              </Button>
              <Button onClick={executeAuthorize} disabled={busy}>
                {busy ? "Signing" : editing ? "Save limits" : "Authorize agent"}
              </Button>
            </DialogActions>
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(revokeAgent)}
        onClose={() => setRevokeAgent(null)}
        title={`Revoke ${revokeAgent?.name ?? "agent"}?`}
        description="It will stop being able to pay from your balance right away. You can authorize the address again later."
      >
        <DialogActions>
          <Button variant="secondary" onClick={() => setRevokeAgent(null)}>
            Keep agent
          </Button>
          <Button variant="danger" onClick={executeRevoke} disabled={busy}>
            {busy ? "Revoking" : "Revoke agent"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(historyAgent)}
        onClose={() => setHistoryAgent(null)}
        title={`${historyAgent?.name ?? ""} payments`}
        description={historyAgent?.address}
      >
        {history.length === 0 ? (
          <EmptyState title="No payments yet" detail="Calls this agent pays for will show up here." />
        ) : (
          <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-md border border-border">
            {history.map((tx) => (
              <li key={tx.id} className="flex justify-between gap-3 px-3 py-2.5 text-[13px]">
                <div className="min-w-0">
                  <p className="font-medium">{tx.provider ?? tx.type}</p>
                  <p className="truncate font-mono text-xs text-muted">{tx.callID ?? tx.hash.slice(0, 14)}</p>
                  {tx.reason && <p className="mt-1 text-xs text-danger">{tx.reason}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Amount value={formatGnot(tx.amountUgnot)} />
                  <TxStatusBadge status={tx.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Dialog>
    </div>
  );
}
