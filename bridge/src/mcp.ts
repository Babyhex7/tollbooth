import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Chain, defaultConfig } from "./chain.ts";
import { payingFetch } from "./client.ts";
import { GnokeyPayer } from "./payer.ts";

const cfg = defaultConfig();
const chain = new Chain(cfg);

const apiUrl = process.env.TOLLBOOTH_DEMO_API ?? "http://127.0.0.1:4020/market-summary";
const ownerAddr = process.env.TOLLBOOTH_OWNER ?? "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
const agentKey = process.env.TOLLBOOTH_AGENT_KEY ?? "agent";
const keyHome = process.env.TOLLBOOTH_KEY_HOME;
const keyPass = process.env.TOLLBOOTH_KEY_PASS ?? "password123";
const gnokeyBin = process.env.GNOKEY_BIN ?? "gnokey";
const maxAmount = BigInt(process.env.TOLLBOOTH_MAX_AMOUNT ?? "100000");

const payer = new GnokeyPayer({
  bin: gnokeyBin,
  home: keyHome,
  key: agentKey,
  password: keyPass,
  cfg,
});

const server = new McpServer({
  name: "tollbooth-mcp-bridge",
  version: "0.1.0",
});

server.tool(
  "get_market_summary",
  "Fetch the paid Gno.land market summary via HTTP 402 + automatic on-chain Tollbooth payment.",
  {
    owner: z.string().optional().describe("Prepaid owner address (g1...)"),
  },
  async ({ owner }) => {
    const targetOwner = owner ?? ownerAddr;
    const { response, paid } = await payingFetch(apiUrl, { method: "GET" }, { payer, owner: targetOwner, maxAmount, chain });
    const text = await response.text();
    if (!response.ok) {
      return { isError: true, content: [{ type: "text", text: `HTTP ${response.status}: ${text}` }] };
    }
    const bal = await chain.balanceOf(targetOwner).catch(() => null);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              paid: paid ? { ...paid, amount: paid.amount.toString() } : null,
              remainingBalanceUgnot: bal?.toString() ?? "unknown",
              data: JSON.parse(text),
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

server.tool(
  "check_balance",
  "Check prepaid GNOT balance (in ugnot) on Tollbooth for an address.",
  { address: z.string().describe("Gno address (g1...)") },
  async ({ address }) => {
    const bal = await chain.balanceOf(address);
    return {
      content: [{ type: "text", text: `${bal} ugnot (${Number(bal) / 1_000_000} GNOT)` }],
    };
  },
);

server.tool(
  "check_allowance",
  "Check an authorized agent's per-call cap, daily cap, and spent today.",
  {
    owner: z.string().describe("Owner address (g1...)"),
    agent: z.string().describe("Agent address (g1...)"),
  },
  async ({ owner, agent }) => {
    const al = await chain.allowance(owner, agent);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              maxPerCall: al.maxPerCall.toString(),
              dailyCap: al.dailyCap.toString(),
              spentToday: al.spentToday.toString(),
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
