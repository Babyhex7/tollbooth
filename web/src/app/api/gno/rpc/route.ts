import { NextResponse } from "next/server";

const RPC_URL = process.env.NEXT_PUBLIC_GNO_RPC ?? "http://127.0.0.1:26657";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const upstream = await fetch(RPC_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      cache: "no-store",
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return NextResponse.json(
      { jsonrpc: "2.0", id: 1, error: { code: -32000, message: (err as Error).message || "RPC unreachable" } },
      { status: 502 },
    );
  }
}
