"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Dialog } from "@/components/ui/primitives";
import { formatGnot, shortAddr } from "@/lib/utils";

export default function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { demoState, notify } = useApp();
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState(demoState.agents[0]?.id ?? "");

  const service = demoState.services.find((s) => s.id === id);
  if (!service) {
    return (
      <div className="space-y-4">
        <Link href="/app/marketplace" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Marketplace
        </Link>
        <Card className="p-8 text-center text-sm text-muted">Service not found.</Card>
      </div>
    );
  }

  const chosenAgent = demoState.agents.find((a) => a.id === selectedAgentId);
  const callsPossible =
    chosenAgent && service.pricePerCallUgnot > 0
      ? Math.floor(chosenAgent.dailyCapUgnot / service.pricePerCallUgnot)
      : 0;

  return (
    <div className="space-y-6">
      <Link href="/app/marketplace" className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Marketplace
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight">{service.name}</h1>
            <Badge variant="emerald">{service.category}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted max-w-2xl">{service.description}</p>
        </div>
        <Button onClick={() => setConnectOpen(true)}>
          <Bot className="h-4 w-4" /> Connect Agent
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Pricing Model</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold text-primary">
              {formatGnot(service.pricePerCallUgnot)} GNOT
            </div>
            <p className="mt-1 text-xs text-muted">Per verified call ({service.paymentMethod})</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Provider Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-semibold font-mono">{service.provider}</div>
            <p className="mt-1 text-xs font-mono text-muted">{shortAddr(service.providerAddress)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted">Usage Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-mono font-semibold">{service.totalCalls.toLocaleString("en-US")}</div>
            <p className="mt-1 text-xs text-muted">Availability {service.availability} · {service.integrationType}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Endpoint & Example Request</CardTitle>
          <Badge variant="outline">{service.integrationType}</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="text-xs text-muted mb-1">Endpoint</div>
            <code className="block rounded-md border border-border bg-surface-subtle px-3 py-2 text-xs font-mono">
              {service.endpoint}
            </code>
          </div>
          <div>
            <div className="text-xs text-muted mb-1">Example Request (with Tollbooth callID proof)</div>
            <pre className="overflow-x-auto rounded-md border border-border bg-surface-subtle p-3 text-xs font-mono">
              {service.exampleRequest}
            </pre>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        title={`Connect Agent to ${service.name}`}
        description="Review how your agent will consume your prepaid GNOT balance."
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-medium mb-1.5">Select Authorized Agent</label>
            <select
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm"
            >
              {demoState.agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (Cap: {formatGnot(a.dailyCapUgnot)} GNOT/day)
                </option>
              ))}
            </select>
          </div>

          {chosenAgent && (
            <div className="rounded-md border border-border bg-surface-subtle p-3.5 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted">Cost per call</span>
                <span className="font-mono font-semibold">{formatGnot(service.pricePerCallUgnot)} GNOT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Agent MaxPerCall</span>
                <span className="font-mono">{formatGnot(chosenAgent.maxPerCallUgnot)} GNOT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Estimated max calls / day</span>
                <span className="font-mono font-semibold">{callsPossible} calls</span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConnectOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConnectOpen(false);
                notify(
                  "Agent bound to service",
                  `${chosenAgent?.name ?? "Agent"} ready to pay ${service.provider} via HTTP 402`,
                  "success",
                );
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Connection
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
