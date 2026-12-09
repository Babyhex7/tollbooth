<p align="center">
  <img src="web/public/logo.png" alt="Tollbooth Logo" width="84" />
</p>

<h1 align="center">Tollbooth</h1>

<p align="center">
  <strong>One Balance. Every Agent. Pay Per Call.</strong><br />
  Prepaid pay-per-call payment rail for AI agents on <strong>Gno.land</strong> — with HTTP 402 verification, contract-enforced spending guardrails, and native <code>gnoweb</code> SVG telemetry.
</p>

<p align="center">
  <a href="https://tollbooth-three.vercel.app"><img src="https://img.shields.io/badge/Live%20App-Vercel-0B5D4B?style=flat-square" alt="Live App" /></a>
  <a href="https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth"><img src="https://img.shields.io/badge/Gno.land-Onyx%20Testnet-16A085?style=flat-square" alt="Onyx Testnet" /></a>
  <img src="https://img.shields.io/badge/Gno%20Tests-16%2F16%20Passing-0B5D4B?style=flat-square" alt="Gno Tests" />
  <img src="https://img.shields.io/badge/HTTP%20402%20Bridge-2%2F2%20Passing-0B5D4B?style=flat-square" alt="Bridge Tests" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-101816?style=flat-square" alt="MIT License" /></a>
</p>

---

## Live Deployments (`onyx-1`)

| Component | Live URL / On-Chain Path |
|---|---|
| **Web Dashboard (Vercel)** | https://tollbooth-three.vercel.app |
| **Main Realm (`gnoweb` SVG)** | https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth |
| **Second Consumer Realm (`premiumprompts`)** | https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/premiumprompts |
| **Reusable Metering Package (`p/meter`)** | `gno.land/p/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/meter` |
| **Testnet RPC Endpoint** | `https://rpc.latest.testnets.gno.land:443` (`chainId: onyx-1`) |

---

## Why Tollbooth

- **AI agents can call tools, not pay for them.** Over **10,000+ public MCP servers** are live today, yet autonomous agents still rely on human credit cards and static API keys.
- **Card rails break on micropayments.** Agent transactions average **~$0.31**, where standard card fees (~$0.30 + 2.9%) wipe out provider margins.
- **Gno.land had no native metered billing primitive.** While HTTP 402 payment rails have processed **100M+ agent transactions** elsewhere, Gno.land lacked a reusable on-chain metering ledger.

**Tollbooth** solves this natively on Gno.land: deposit GNOT once, cap every agent on-chain (`MaxPerCall` and `DailyCap`), let agents settle per-call over HTTP 402, and inspect live SVG telemetry straight from `gnoweb`.

---

## Architecture

```mermaid
flowchart LR
  A["AI Agent (IDE / LLM)"] -->|"1. Request API / MCP tool"| B["MCP Bridge (payingFetch)"]
  B -->|"2. No receipt"| C["Paid API (5-line paywall)"]
  C -->|"3. HTTP 402 + price + callID"| B
  B -->|"4. Charge(owner, provider, units, callID)"| D["r/tollbooth (Gno Realm)"]
  D -->|"imports"| E["p/meter (Reusable Ledger)"]
  C -->|"5. IsPaid(provider, callID, amount)"| D
  C -->|"6. Release response once"| A
  D -->|"Render(path) -> SVG"| F["gnoweb Telemetry Dashboard"]
```

### Key On-Chain Guarantees
- **Escrow Invariant (`CheckInvariant`):** `sum(balances) + feePool == totalDeposited - totalWithdrawn`, with zero negative balances.
- **Contract-Enforced Guardrails:** Every authorized agent is strictly bounded by `MaxPerCall` and `DailyCap` (`ErrExceedsCall`, `ErrExceedsDaily`), and can be revoked immediately (`Revoke`).
- **Anti-Replay Receipts:** Every `callID` is stored on-chain and can only settle and release content once (`ErrReplay`).
- **Gno-Native SVG Telemetry:** `Render("")`, `Render("u/<addr>")`, and `Render("p/<name>")` output embedded SVG charts directly from realm state with zero backend required for telemetry.

---

## 5-Minute Integration

### 1. Import `p/meter` in Any Gno Realm
Proven live on Onyx Testnet by [`r/premiumprompts`](r/premiumprompts/premiumprompts.gno):

```go
import "gno.land/p/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/meter"

var ledger, _ = meter.New(100) // 1% protocol fee (100 bps)
ledger.Deposit(owner, 5_000_000)
ledger.Authorize(owner, agent, 30_000, 100_000) // MaxPerCall, DailyCap
receipt, err := ledger.Charge(owner, agent, provider, 10_000, callID, now)
```

### 2. Add HTTP 402 Paywall to Any API (5 Lines of TypeScript)
Using [`bridge/src/paywall.ts`](bridge/src/paywall.ts):

```ts
import { Chain } from "./bridge/src/chain.ts";
import { paywall } from "./bridge/src/paywall.ts";

const guard = paywall({
  chain: new Chain(),
  provider: "ai-oracle",
  pricePerUnit: 25_000n, // 0.025 GNOT
  service: "oracle-feed",
});

export const fetch = (req: Request) =>
  guard(req, () => Response.json(data));
```

---

## Repository Structure

| Path | Description |
|---|---|
| [`p/meter/`](p/meter/) | Reusable Gno metering package (`Account`, `Allowance`, `Receipt`, `Charge`, `IsPaid`, `CheckInvariant`) |
| [`r/tollbooth/`](r/tollbooth/) | Main Gno realm (`Deposit`, `Withdraw`, `Authorize`, `Revoke`, `RegisterProvider`, `Charge`, `ClaimEarnings`, `Render` SVG) |
| [`r/premiumprompts/`](r/premiumprompts/) | Second Gno realm importing `p/meter` — proves real cross-realm composability |
| [`bridge/`](bridge/) | TypeScript HTTP 402 `paywall()` SDK, `payingFetch()` client, `GnokeyPayer`, Demo API, and MCP server (`@modelcontextprotocol/sdk`) |
| [`web/`](web/) | Next.js + TypeScript + Tailwind dashboard with Demo mode, Live Gno ABCI RPC queries, and Adena Wallet integration |
| [`video/`](video/) | Automated Playwright + FFmpeg + Remotion 1080p launch video pipeline |
| [`scripts/`](scripts/) | Cross-platform test & deployment scripts (`gnotest.sh`, `deploy-testnet.sh`, `gnotest.ps1`, `stage.ps1`, `e2e.ps1`) |

---

## Quick Start

### 1. Run Gno Smart Contract Tests (`16/16`)
**macOS / Linux:**
```bash
./scripts/gnotest.sh
```
**Windows (PowerShell):**
```powershell
.\scripts\gnotest.ps1
```

### 2. Deploy to Gno.land Testnet (`onyx-1`)
```bash
./scripts/deploy-testnet.sh <gnokey-name> https://rpc.latest.testnets.gno.land:443 onyx-1
```
Stages your `g1...` namespace, runs `gno test`, deploys `p/meter` → `r/tollbooth` → `r/premiumprompts` in dependency order, and seeds initial on-chain state.

### 3. Run HTTP 402 Bridge & MCP Server Tests (`2/2`)
```bash
cd bridge
npm install
npm test
```

### 4. Run the Web App Locally
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:3000`. Toggle between **Demo** and **Live (`onyx-1`)** in the sidebar.

### 5. Automated Demo Video Pipeline
```bash
cd video
npm install
npm run capture   # records live 1080p clips from Vercel & Onyx Testnet
npm run audio     # generates ambient bed + restrained SFX
npm run render    # renders video/out/tollbooth-demo.mp4 (01:58 @ 30fps)
```

---

## Post-Hackathon Retention Roadmap

1. **Publish `p/meter` as a shared ecosystem primitive** with integration templates for Gno realm builders.
2. **Onboard consumer realms & MCP providers** following the `r/premiumprompts` pattern on Onyx and Gno.land Mainnet.
3. **Mainnet-grade extensions:** multi-token GRC20 metering, streaming micro-settlements, and Adena-signed agent session keys.

---

## License

[MIT](LICENSE)
