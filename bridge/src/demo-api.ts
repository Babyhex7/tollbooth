import http from "node:http";
import { Chain } from "./chain.ts";
import { paywall } from "./paywall.ts";

const port = Number(process.env.DEMO_API_PORT ?? 4020);
const provider = process.env.DEMO_PROVIDER ?? "market";
const pricePerUnit = BigInt(process.env.DEMO_PRICE ?? "10000"); // 0.01 GNOT

const chain = new Chain();
const guard = paywall({
  chain,
  provider,
  pricePerUnit,
  units: 1,
  service: "market-summary",
});

export function createDemoServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    if (url.pathname === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, provider, realm: chain.realm }));
      return;
    }

    if (url.pathname === "/market-summary") {
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (typeof v === "string") headers.set(k, v);
      }
      const webReq = new Request(url.toString(), { method: req.method ?? "GET", headers });
      const webRes = await guard(webReq, () =>
        Response.json({
          service: "market-summary",
          provider,
          timestamp: new Date().toISOString(),
          summary: {
            gnot_usd: 0.42,
            network: chain.cfg.chainId,
            active_agents_24h: 128,
            highlights: [
              "Gno.land metered API volume up 18% DoD",
              "Top category: Finance & Research MCP tools",
              "Median settlement latency: 1 block",
            ],
          },
        }),
      );
      const outHeaders: Record<string, string> = {};
      webRes.headers.forEach((v, k) => (outHeaders[k] = v));
      res.writeHead(webRes.status, outHeaders);
      res.end(await webRes.text());
      return;
    }

    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not_found" }));
  });
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("demo-api.ts")) {
  const srv = createDemoServer();
  srv.listen(port, "127.0.0.1", () => {
    console.error(`[tollbooth demo-api] listening on http://127.0.0.1:${port} (provider=${provider}, price=${pricePerUnit} ugnot)`);
  });
}
