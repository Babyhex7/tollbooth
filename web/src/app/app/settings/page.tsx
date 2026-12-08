"use client";

import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export default function SettingsPage() {
  const { mode, setMode, theme, toggleTheme, status, address, connectWallet } = useApp();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="text-xs text-muted">Network mode, Gno.land RPC configuration, and appearance.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Network & Data Source</CardTitle>
          <Badge variant={status.connected ? "emerald" : "danger"}>
            {status.connected ? "Connected" : "Offline"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-foreground">Execution Mode</div>
              <div className="text-muted">Demo sandbox uses localStorage; Live mode queries Gno JSON-RPC.</div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant={mode === "demo" ? "primary" : "outline"} onClick={() => setMode("demo")}>
                Demo
              </Button>
              <Button size="sm" variant={mode === "live" ? "primary" : "outline"} onClick={() => setMode("live")}>
                Live RPC
              </Button>
            </div>
          </div>

          <div className="rounded-md border border-border bg-surface-subtle p-3.5 space-y-1.5 font-mono">
            <div>RPC URL: {status.rpcUrl}</div>
            <div>Chain ID: {status.chainId}</div>
            <div>Namespace: {status.namespace}</div>
            <div>Realm Path: {status.realmPath}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Wallet & Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-foreground">Active Address</div>
              <div className="font-mono text-muted">{address}</div>
            </div>
            <Button size="sm" variant="outline" onClick={connectWallet}>
              Connect Wallet
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-foreground">Color Theme</div>
              <div className="text-muted">Current: {theme}</div>
            </div>
            <Button size="sm" variant="outline" onClick={toggleTheme}>
              Switch to {theme === "light" ? "Dark" : "Light"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
