"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Loader2, Wallet as WalletIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useApp } from "@/components/app-provider";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Dialog, Input, Label } from "@/components/ui/primitives";
import { depositSchema, withdrawSchema } from "@/lib/domain/schemas";
import { formatGnot, formatUtcDate, gnotToUgnot } from "@/lib/utils";

type DepositValues = z.infer<typeof depositSchema>;
type WithdrawValues = z.infer<typeof withdrawSchema>;

export default function WalletPage() {
  const { mode, demoState, liveBalanceUgnot, address, adapter, handleTxResult } = useApp();
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositStep, setDepositStep] = useState<"form" | "summary" | "pending" | "success">("form");
  const [pendingAmt, setPendingAmt] = useState(0);
  const [lastHash, setLastHash] = useState<string | undefined>();

  const availableUgnot = mode === "live" ? (liveBalanceUgnot ?? 0) : demoState.balanceUgnot;

  const depositForm = useForm<DepositValues>({
    resolver: zodResolver(depositSchema) as never,
    defaultValues: { amountGnot: 5 },
  });

  const withdrawForm = useForm<WithdrawValues>({
    resolver: zodResolver(withdrawSchema) as never,
    defaultValues: { amountGnot: 1 },
  });

  const walletHistory = demoState.transactions.filter(
    (t) => t.type === "deposit" || t.type === "withdrawal",
  );

  const onDepositSubmit = (vals: DepositValues) => {
    setPendingAmt(vals.amountGnot);
    setDepositStep("summary");
  };

  const confirmDeposit = async () => {
    setDepositStep("pending");
    const res = await adapter.deposit(address, gnotToUgnot(pendingAmt));
    if (res.ok) {
      setLastHash(res.txHash);
      setDepositStep("success");
      handleTxResult(res, `Deposited ${pendingAmt} GNOT`);
    } else {
      setDepositOpen(false);
      setDepositStep("form");
      handleTxResult(res, "Deposit");
    }
  };

  const onWithdrawSubmit = async (vals: WithdrawValues) => {
    const ugnot = gnotToUgnot(vals.amountGnot);
    if (ugnot > availableUgnot) {
      withdrawForm.setError("amountGnot", { message: "Amount exceeds available prepaid balance" });
      return;
    }
    const res = await adapter.withdraw(address, ugnot);
    setWithdrawOpen(false);
    handleTxResult(res, `Withdrew ${vals.amountGnot} GNOT`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Wallet</h1>
          <p className="text-xs text-muted">
            Manage your prepaid GNOT escrow balance for autonomous agent calls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              withdrawForm.reset({ amountGnot: 1 });
              setWithdrawOpen(true);
            }}
          >
            <ArrowUpRight className="h-3.5 w-3.5" /> Withdraw
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setDepositStep("form");
              depositForm.reset({ amountGnot: 5 });
              setDepositOpen(true);
            }}
          >
            <ArrowDownLeft className="h-3.5 w-3.5" /> Deposit GNOT
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Available Balance</CardTitle>
            <WalletIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">{formatGnot(availableUgnot)} GNOT</div>
            <Badge variant={mode === "live" ? "emerald" : "warning"} className="mt-1.5">
              {mode === "live" ? "On-chain BalanceOf" : "Demo Balance"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Total Deposited</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">
              {formatGnot(demoState.totalDepositedUgnot)} GNOT
            </div>
            <p className="mt-1 text-[11px] text-muted">Lifetime top-ups</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted">Total Withdrawn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold font-mono">
              {formatGnot(demoState.totalWithdrawnUgnot)} GNOT
            </div>
            <p className="mt-1 text-[11px] text-muted">Returned to owner wallet</p>
          </CardContent>
        </Card>
      </div>

      {/* Deposit & Withdrawal History */}
      <Card>
        <CardHeader>
          <CardTitle>Deposit & Withdrawal History</CardTitle>
          <Badge variant="outline">{walletHistory.length} records</Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {walletHistory.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">No deposits or withdrawals yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 pr-4 font-medium">Amount</th>
                  <th className="py-2 pr-4 font-medium">Tx Hash</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {walletHistory.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 pr-4 font-medium capitalize">{tx.type}</td>
                    <td className="py-2.5 pr-4 font-mono">{formatGnot(tx.amountUgnot)} GNOT</td>
                    <td className="py-2.5 pr-4 font-mono text-muted">{tx.hash.slice(0, 18)}...</td>
                    <td className="py-2.5 pr-4">
                      <Badge variant="emerald">{tx.status}</Badge>
                    </td>
                    <td className="py-2.5 text-muted">{formatUtcDate(tx.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Deposit Dialog (Multi-step: Form -> Summary -> Pending -> Success) */}
      <Dialog
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        title="Deposit GNOT to Tollbooth"
        description="Funds are held in your on-chain prepaid ledger for authorized agents."
      >
        {depositStep === "form" && (
          <form onSubmit={depositForm.handleSubmit(onDepositSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="dep-amt">Amount (GNOT)</Label>
              <Input id="dep-amt" type="number" step="0.01" {...depositForm.register("amountGnot")} />
              {depositForm.formState.errors.amountGnot && (
                <p className="mt-1 text-xs text-red-600">{depositForm.formState.errors.amountGnot.message}</p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDepositOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Review Deposit</Button>
            </div>
          </form>
        )}

        {depositStep === "summary" && (
          <div className="space-y-4">
            <div className="rounded-md border border-border bg-surface-subtle p-3.5 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-muted">Deposit Amount</span>
                <span className="font-mono font-semibold">{pendingAmt} GNOT ({gnotToUgnot(pendingAmt).toLocaleString("en-US")} ugnot)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Contract Call</span>
                <span className="font-mono">tollbooth.Deposit()</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Execution Mode</span>
                <span>{mode === "live" ? "Live (Adena / gnokey)" : "Demo Sandbox"}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDepositStep("form")}>
                Back
              </Button>
              <Button onClick={confirmDeposit}>Confirm Transaction</Button>
            </div>
          </div>
        )}

        {depositStep === "pending" && (
          <div className="py-8 flex flex-col items-center gap-3 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <div className="text-sm font-medium">Broadcasting transaction...</div>
            <p className="text-xs text-muted">Waiting for confirmation</p>
          </div>
        )}

        {depositStep === "success" && (
          <div className="py-4 space-y-4 text-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
            <div>
              <div className="text-sm font-semibold">Deposit Confirmed</div>
              <p className="mt-1 text-xs text-muted">
                +{pendingAmt} GNOT credited to your prepaid balance.
              </p>
              {lastHash && <p className="mt-1 font-mono text-[11px] text-muted">{lastHash}</p>}
            </div>
            <Button onClick={() => setDepositOpen(false)} className="w-full">
              Done
            </Button>
          </div>
        )}
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title="Withdraw GNOT"
        description={`Available prepaid balance: ${formatGnot(availableUgnot)} GNOT`}
      >
        <form onSubmit={withdrawForm.handleSubmit(onWithdrawSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="wd-amt">Amount (GNOT)</Label>
            <Input id="wd-amt" type="number" step="0.01" {...withdrawForm.register("amountGnot")} />
            {withdrawForm.formState.errors.amountGnot && (
              <p className="mt-1 text-xs text-red-600">{withdrawForm.formState.errors.amountGnot.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setWithdrawOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Confirm Withdrawal</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
