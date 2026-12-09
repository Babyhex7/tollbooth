"use client";

import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardHeader, CardTitle, DetailList, PageHeader, Segmented } from "@/components/ui/primitives";

function Row({ title, detail, control }: { title: string; detail: React.ReactNode; control: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <div className="mt-0.5 break-all text-[13px] text-muted">{detail}</div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { mode, setMode, theme, toggleTheme, status, address, walletConnected, connectWallet } = useApp();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader title="Settings" description="Where the dashboard reads data from, which wallet signs, and how it looks." />

      <Card>
        <CardHeader>
          <CardTitle>Network</CardTitle>
          <Badge variant={mode === "demo" ? "warning" : status.connected ? "success" : "danger"}>
            {mode === "demo" ? "Demo data" : status.connected ? "Connected" : "Offline"}
          </Badge>
        </CardHeader>
        <div className="divide-y divide-border">
          <Row
            title="Data source"
            detail="Demo keeps everything in this browser. Live reads and writes through a Gno JSON-RPC node."
            control={
              <Segmented
                label="Data source"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "demo", label: "Demo" },
                  { value: "live", label: "Live" },
                ]}
              />
            }
          />
          <div className="px-4 py-4">
            <DetailList
              rows={[
                { label: "RPC URL", value: <span className="font-mono text-xs">{status.rpcUrl}</span> },
                { label: "Chain ID", value: <span className="font-mono text-xs">{status.chainId}</span> },
                { label: "Namespace", value: <span className="font-mono text-xs">{status.namespace}</span> },
                { label: "Realm", value: <span className="font-mono text-xs">{status.realmPath}</span> },
              ]}
            />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Wallet and appearance</CardTitle>
        </CardHeader>
        <div className="divide-y divide-border">
          <Row
            title="Signing address"
            detail={<span className="font-mono">{address}</span>}
            control={
              <Button size="sm" variant="secondary" onClick={connectWallet} disabled={walletConnected}>
                {walletConnected ? "Connected" : mode === "demo" ? "Connect demo wallet" : "Connect Adena"}
              </Button>
            }
          />
          <Row
            title="Theme"
            detail={`Using the ${theme} theme. Your choice is saved in this browser.`}
            control={
              <Button size="sm" variant="secondary" onClick={toggleTheme}>
                Use {theme === "light" ? "dark" : "light"} theme
              </Button>
            }
          />
        </div>
      </Card>
    </div>
  );
}
