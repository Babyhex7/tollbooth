export interface AdenaResponse<T = unknown> {
  code: number;
  status: "success" | "failure";
  type: string;
  message: string;
  data: T;
}

export interface AdenaAccountData {
  address: string;
  coins?: string;
  chainId?: string;
  status?: string;
}

export interface AdenaMessage {
  type: "/vm.m_call" | "/bank.MsgSend";
  value: Record<string, unknown>;
}

export interface AdenaWindow {
  AddEstablish(siteName: string): Promise<AdenaResponse>;
  GetAccount(): Promise<AdenaResponse<AdenaAccountData>>;
  DoContract(params: {
    messages: AdenaMessage[];
    gasFee?: number;
    gasWanted?: number;
    memo?: string;
  }): Promise<AdenaResponse<{ hash?: string }>>;
}

declare global {
  interface Window {
    adena?: AdenaWindow;
  }
}

export function hasAdena(): boolean {
  return typeof window !== "undefined" && typeof window.adena !== "undefined";
}

export async function connectAdena(siteName = "Tollbooth"): Promise<{
  ok: boolean;
  address?: string;
  error?: string;
}> {
  if (!hasAdena() || !window.adena) {
    return { ok: false, error: "Adena wallet extension not detected in this browser." };
  }
  try {
    await window.adena.AddEstablish(siteName);
    const acc = await window.adena.GetAccount();
    if (acc.status === "success" && acc.data?.address) {
      return { ok: true, address: acc.data.address };
    }
    return { ok: false, error: acc.message || "Could not read Adena account." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Wallet connection rejected." };
  }
}

export async function callAdenaContract(params: {
  caller: string;
  pkgPath: string;
  func: string;
  args?: string[];
  send?: string;
}): Promise<{ ok: boolean; txHash?: string; error?: string }> {
  if (!hasAdena() || !window.adena) {
    return { ok: false, error: "Adena wallet extension unavailable." };
  }
  try {
    const res = await window.adena.DoContract({
      messages: [
        {
          type: "/vm.m_call",
          value: {
            caller: params.caller,
            pkg_path: params.pkgPath,
            func: params.func,
            args: params.args ?? [],
            send: params.send ?? "",
          },
        },
      ],
      gasFee: 1_000_000,
      gasWanted: 50_000_000,
    });
    if (res.status === "success") {
      return { ok: true, txHash: res.data?.hash };
    }
    return { ok: false, error: res.message || "Contract call rejected." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Contract call failed." };
  }
}
