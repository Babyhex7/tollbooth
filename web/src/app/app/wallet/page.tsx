"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useApp } from "@/components/app-provider";
import {
  Amount,
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  DetailList,
  Dialog,
  DialogActions,
  EmptyState,
  FieldError,
  Input,
  Label,
  PageHeader,
  TxStatusBadge,
} from "@/components/ui/primitives";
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
  const [withdrawing, setWithdrawing] = useState(false);

  const availableUgnot = mode === "live" ? (liveBalanceUgnot ?? 0) : demoState.balanceUgnot;

  const depositForm = useForm<DepositValues>({
    resolver: zodResolver(depositSchema) as never,
    defaultValues: { amountGnot: 5 },
  });

  const withdrawForm = useForm<WithdrawValues>({
    resolver: zodResolver(withdrawSchema) as never,
    defaultValues: { amountGnot: 1 },
  });

  const walletHistory = demoState.transactions.filter((t) => t.type === "deposit" || t.type === "withdrawal");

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
      withdrawForm.setError("amountGnot", { message: "That is more than your available balance." });
      return;
    }
    setWithdrawing(true);
    const res = await adapter.withdraw(address, ugnot);
    setWithdrawing(false);
    setWithdrawOpen(false);
    handleTxResult(res, `Withdrew ${vals.amountGnot} GNOT`);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Wallet"
        description="Your agents pay from this balance. Top it up or take GNOT back out at any time."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                withdrawForm.reset({ amountGnot: 1 });
                setWithdrawOpen(true);
              }}
            >
              Withdraw
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setDepositStep("form");
                depositForm.reset({ amountGnot: 5 });
                setDepositOpen(true);
              }}
            >
              Deposit GNOT
            </Button>
          </>
        }
      />

      <Card className="grid sm:grid-cols-3 sm:divide-x sm:divide-border">
        <div className="border-b border-border p-5 sm:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted">Available</p>
            <Badge variant={mode === "live" ? "success" : "warning"}>{mode === "live" ? "Read from chain" : "Demo data"}</Badge>
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.03em]">
            <Amount value={formatGnot(availableUgnot)} />
          </p>
        </div>
        <div className="border-b border-border p-5 sm:border-b-0">
          <p className="text-sm text-muted">Deposited, all time</p>
          <p className="mt-2 text-xl font-semibold">
            <Amount value={formatGnot(demoState.totalDepositedUgnot)} />
          </p>
        </div>
        <div className="p-5">
          <p className="text-sm text-muted">Withdrawn, all time</p>
          <p className="mt-2 text-xl font-semibold">
            <Amount value={formatGnot(demoState.totalWithdrawnUgnot)} />
          </p>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Deposits and withdrawals</CardTitle>
          <span className="text-xs text-muted tabular-nums">{walletHistory.length} total</span>
        </CardHeader>
        {walletHistory.length === 0 ? (
          <EmptyState
            title="No deposits yet"
            detail="Deposit GNOT so your agents have something to pay with."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="px-4 py-2 font-medium">Type</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Tx</th>
                  <th className="px-4 py-2 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {walletHistory.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-2.5 font-medium">{tx.type === "deposit" ? "Deposit" : "Withdrawal"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Amount value={`${tx.type === "deposit" ? "+" : "-"}${formatGnot(tx.amountUgnot)}`} />
                    </td>
                    <td className="px-4 py-2.5">
                      <TxStatusBadge status={tx.status} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-muted">{tx.hash.slice(0, 16)}</td>
                    <td className="px-4 py-2.5 text-right text-muted tabular-nums">{formatUtcDate(tx.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        title="Deposit GNOT"
        description="The GNOT stays in the Tollbooth realm under your address until an agent spends it or you withdraw it."
      >
        {depositStep === "form" && (
          <form onSubmit={depositForm.handleSubmit(onDepositSubmit)} noValidate>
            <Label htmlFor="dep-amt">Amount (GNOT)</Label>
            <Input
              id="dep-amt"
              type="number"
              step="0.01"
              inputMode="decimal"
              aria-invalid={Boolean(depositForm.formState.errors.amountGnot)}
              {...depositForm.register("amountGnot")}
            />
            <FieldError message={depositForm.formState.errors.amountGnot?.message} />
            <DialogActions>
              <Button variant="secondary" onClick={() => setDepositOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Review deposit</Button>
            </DialogActions>
          </form>
        )}

        {depositStep === "summary" && (
          <div>
            <DetailList
              rows={[
                {
                  label: "Amount",
                  value: (
                    <span className="font-mono">
                      {pendingAmt} GNOT{" "}
                      <span className="text-muted">({gnotToUgnot(pendingAmt).toLocaleString("en-US")} ugnot)</span>
                    </span>
                  ),
                },
                { label: "Contract call", value: <span className="font-mono">tollbooth.Deposit()</span> },
                { label: "Signed with", value: mode === "live" ? "Adena or gnokey" : "Demo wallet" },
              ]}
            />
            <DialogActions>
              <Button variant="secondary" onClick={() => setDepositStep("form")}>
                Back
              </Button>
              <Button onClick={confirmDeposit}>Confirm transaction</Button>
            </DialogActions>
          </div>
        )}

        {depositStep === "pending" && (
          <div className="flex flex-col items-center gap-2 py-8 text-center" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-muted" aria-hidden="true" />
            <p className="text-sm font-medium">Sending transaction</p>
            <p className="text-[13px] text-muted">Waiting for the block to include it.</p>
          </div>
        )}

        {depositStep === "success" && (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-paid" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold">Deposit confirmed</p>
            <p className="mt-1 text-[13px] text-muted">{pendingAmt} GNOT added to your prepaid balance.</p>
            {lastHash && <p className="mt-1 break-all font-mono text-xs text-muted">{lastHash}</p>}
            <DialogActions>
              <Button onClick={() => setDepositOpen(false)} className="w-full sm:w-auto">
                Done
              </Button>
            </DialogActions>
          </div>
        )}
      </Dialog>

      <Dialog
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title="Withdraw GNOT"
        description={`Available: ${formatGnot(availableUgnot)} GNOT`}
      >
        <form onSubmit={withdrawForm.handleSubmit(onWithdrawSubmit)} noValidate>
          <Label htmlFor="wd-amt">Amount (GNOT)</Label>
          <Input
            id="wd-amt"
            type="number"
            step="0.01"
            inputMode="decimal"
            aria-invalid={Boolean(withdrawForm.formState.errors.amountGnot)}
            {...withdrawForm.register("amountGnot")}
          />
          <FieldError message={withdrawForm.formState.errors.amountGnot?.message} />
          <DialogActions>
            <Button variant="secondary" onClick={() => setWithdrawOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={withdrawing}>
              {withdrawing ? "Withdrawing" : "Confirm withdrawal"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
