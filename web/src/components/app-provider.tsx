"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ChainAdapter, ChainStatus, TxResult } from "@/lib/chain/adapter";
import { connectAdena, hasAdena } from "@/lib/chain/adena";
import { DemoAdapter, loadDemoState } from "@/lib/chain/demo-adapter";
import { GnoAdapter } from "@/lib/chain/gno-adapter";
import { DEFAULT_OWNER_ADDR, INITIAL_DEMO_STATE } from "@/lib/demo/data";
import type { DemoStoreState, NetworkMode } from "@/lib/domain/types";

interface ToastMsg {
  id: number;
  title: string;
  detail?: string;
  kind: "success" | "error" | "info";
}

interface AppContextValue {
  mode: NetworkMode;
  setMode: (m: NetworkMode) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  address: string;
  walletConnected: boolean;
  connectWallet: () => Promise<void>;
  status: ChainStatus;
  liveBalanceUgnot: number | null;
  liveRenderSvg: string | null;
  demoState: DemoStoreState;
  adapter: ChainAdapter;
  refresh: () => Promise<void>;
  notify: (title: string, detail?: string, kind?: ToastMsg["kind"]) => void;
  lastGnokeyCmd: string | null;
  clearGnokeyCmd: () => void;
  handleTxResult: (res: TxResult, successTitle: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<NetworkMode>("demo");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [address, setAddress] = useState(DEFAULT_OWNER_ADDR);
  const [walletConnected, setWalletConnected] = useState(false);
  const [demoState, setDemoState] = useState<DemoStoreState>(INITIAL_DEMO_STATE);
  const [liveBalanceUgnot, setLiveBalanceUgnot] = useState<number | null>(null);
  const [liveRenderSvg, setLiveRenderSvg] = useState<string | null>(null);
  const [lastGnokeyCmd, setLastGnokeyCmd] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [status, setStatus] = useState<ChainStatus>({
    mode: "demo",
    connected: true,
    rpcUrl: "demo://local-simulation",
    chainId: "demo-sandbox",
    namespace: DEFAULT_OWNER_ADDR,
    realmPath: "gno.land/r/tollbooth/tollbooth",
    blockHeight: 1485,
  });

  const demoAdapter = useMemo(() => new DemoAdapter(), []);
  const gnoAdapter = useMemo(() => new GnoAdapter(), []);
  const adapter = mode === "demo" ? demoAdapter : gnoAdapter;

  const notify = useCallback((title: string, detail?: string, kind: ToastMsg["kind"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  const refresh = useCallback(async () => {
    if (mode === "demo") {
      setDemoState(loadDemoState());
      setStatus(await demoAdapter.getStatus());
      setLiveBalanceUgnot(null);
      setLiveRenderSvg(null);
      return;
    }
    const st = await gnoAdapter.getStatus();
    setStatus(st);
    if (st.connected) {
      const [bal, rend] = await Promise.all([
        gnoAdapter.getBalance(address),
        gnoAdapter.renderDashboard(`u/${address}`),
      ]);
      setLiveBalanceUgnot(bal.error ? null : bal.ugnot);
      setLiveRenderSvg(rend.svgDataUri ?? null);
    } else {
      setLiveBalanceUgnot(null);
      setLiveRenderSvg(null);
    }
  }, [mode, address, demoAdapter, gnoAdapter]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void refresh();
    });
    return () => {
      active = false;
    };
  }, [refresh]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const setMode = useCallback((m: NetworkMode) => {
    setLastGnokeyCmd(null);
    setModeState(m);
  }, []);

  const connectWallet = useCallback(async () => {
    if (mode === "demo") {
      setWalletConnected(true);
      notify("Demo wallet connected", address, "success");
      return;
    }
    if (!hasAdena()) {
      notify(
        "Adena wallet unavailable",
        "Install Adena browser extension or use the gnokey CLI command in Live actions.",
        "error",
      );
      return;
    }
    const res = await connectAdena("Tollbooth");
    if (res.ok && res.address) {
      setAddress(res.address);
      setWalletConnected(true);
      notify("Adena connected", res.address, "success");
    } else {
      notify("Wallet connection failed", res.error, "error");
    }
  }, [mode, address, notify]);

  const handleTxResult = useCallback(
    (res: TxResult, successTitle: string) => {
      if (res.ok) {
        setLastGnokeyCmd(null);
        notify(successTitle, res.txHash ? `Tx: ${res.txHash.slice(0, 18)}...` : undefined, "success");
        refresh();
        return;
      }
      if (res.gnokeyCommand) setLastGnokeyCmd(res.gnokeyCommand);
      notify(res.walletUnavailable ? "Wallet unavailable" : "Transaction failed", res.error, "error");
    },
    [notify, refresh],
  );

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        theme,
        toggleTheme,
        address,
        walletConnected,
        connectWallet,
        status,
        liveBalanceUgnot,
        liveRenderSvg,
        demoState,
        adapter,
        refresh,
        notify,
        lastGnokeyCmd,
        clearGnokeyCmd: () => setLastGnokeyCmd(null),
        handleTxResult,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="rounded-lg border border-border bg-surface px-4 py-3 shadow-lg text-sm"
            >
              <div className="font-medium text-foreground flex items-center gap-2">
                <span
                  className={
                    t.kind === "success"
                      ? "h-2 w-2 rounded-full bg-emerald-500"
                      : t.kind === "error"
                        ? "h-2 w-2 rounded-full bg-red-500"
                        : "h-2 w-2 rounded-full bg-accent"
                  }
                />
                {t.title}
              </div>
              {t.detail && <p className="mt-1 text-xs text-muted break-all">{t.detail}</p>}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
