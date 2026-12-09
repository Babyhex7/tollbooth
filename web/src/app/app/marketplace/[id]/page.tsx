"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useApp } from "@/components/app-provider";
import {
  Amount,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DetailList,
  Dialog,
  DialogActions,
  EmptyState,
  Label,
  Select,
  buttonClasses,
} from "@/components/ui/primitives";
import { formatGnot, shortAddr } from "@/lib/utils";

export default function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { demoState, notify } = useApp();
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState(demoState.agents[0]?.id ?? "");

  const service = demoState.services.find((s) => s.id === id);

  const back = (
    <Link href="/app/marketplace" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Marketplace
    </Link>
  );

  if (!service) {
    return (
      <div className="space-y-4">
        {back}
        <Card>
          <EmptyState
            title="Service not found"
            detail={`No service with the id "${id}". It may have been removed by its provider.`}
            action={
              <Link href="/app/marketplace" className={buttonClasses("secondary", "sm")}>
                Back to marketplace
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const chosenAgent = demoState.agents.find((a) => a.id === selectedAgentId);
  const callsPossible =
    chosenAgent && service.pricePerCallUgnot > 0 ? Math.floor(chosenAgent.dailyCapUgnot / service.pricePerCallUgnot) : 0;
  const overLimit = chosenAgent ? service.pricePerCallUgnot > chosenAgent.maxPerCallUgnot : false;

  return (
    <div className="space-y-8">
      <div className="space-y-4 border-b border-border pb-5">
        {back}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-[-0.025em]">{service.name}</h1>
              <Badge>{service.category}</Badge>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-muted">{service.description}</p>
          </div>
          <Button onClick={() => setConnectOpen(true)} disabled={demoState.agents.length === 0}>
            Connect an agent
          </Button>
        </div>
      </div>

      <Card className="grid sm:grid-cols-3 sm:divide-x sm:divide-border">
        <div className="border-b border-border p-5 sm:border-b-0">
          <p className="text-sm text-muted">Price</p>
          <p className="mt-2 text-2xl font-semibold">
            <Amount value={formatGnot(service.pricePerCallUgnot)} unit="GNOT / call" />
          </p>
        </div>
        <div className="border-b border-border p-5 sm:border-b-0">
          <p className="text-sm text-muted">Provider</p>
          <p className="mt-2 font-mono text-sm font-medium">{service.provider}</p>
          <p className="font-mono text-xs text-muted">{shortAddr(service.providerAddress)}</p>
        </div>
        <div className="p-5">
          <p className="text-sm text-muted">Calls served</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">{service.totalCalls.toLocaleString("en-US")}</p>
          <p className="text-xs text-muted">{service.integrationType}</p>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How to call it</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-1.5 text-[13px] text-muted">Endpoint</p>
            <code className="block overflow-x-auto rounded-md border border-border bg-code px-3 py-2 font-mono text-[13px]">
              {service.endpoint}
            </code>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-muted">
              Example request, retried with the callID after the payment settles
            </p>
            <pre className="overflow-x-auto rounded-md border border-border bg-code p-3 font-mono text-[13px] leading-relaxed">
              {service.exampleRequest}
            </pre>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        title={`Connect an agent to ${service.name}`}
        description="Check that the agent's limits leave room for this price before it starts calling."
      >
        <Label htmlFor="agent-select">Agent</Label>
        <Select id="agent-select" value={selectedAgentId} onChange={(e) => setSelectedAgentId(e.target.value)}>
          {demoState.agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>

        {chosenAgent && (
          <div className="mt-4">
            <DetailList
              rows={[
                { label: "Price per call", value: <Amount value={formatGnot(service.pricePerCallUgnot)} /> },
                { label: "Agent per-call limit", value: <Amount value={formatGnot(chosenAgent.maxPerCallUgnot)} /> },
                {
                  label: "Calls per day at this price",
                  value: <span className="font-mono tabular-nums">{overLimit ? 0 : callsPossible}</span>,
                },
              ]}
            />
            {overLimit && (
              <p role="alert" className="mt-3 text-[13px] text-danger">
                This price is above {chosenAgent.name}&apos;s per-call limit, so every call would be rejected. Raise the
                limit on the Agents page first.
              </p>
            )}
          </div>
        )}

        <DialogActions>
          <Button variant="secondary" onClick={() => setConnectOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={overLimit}
            onClick={() => {
              setConnectOpen(false);
              notify(
                `${chosenAgent?.name ?? "Agent"} connected`,
                `It will pay ${service.provider} through HTTP 402 on its next call.`,
                "success",
              );
            }}
          >
            Connect agent
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
