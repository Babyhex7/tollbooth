# Tollbooth — Pay-per-Call Payment Rail for AI Agents on Gno.land

**"One Balance. Every Agent. Pay Per Call."**

Tollbooth is prepaid payment infrastructure on Gno.land enabling autonomous AI agents to pay REST APIs and MCP tools per call using GNOT, with contract-enforced spending guardrails (`MaxPerCall`, `DailyCap`), anti-replay `callID` receipts, and trustless HTTP 402 verification.

---

## Live Deployments (Onyx Testnet `onyx-1` & Web)

| Component | Link / Path |
|---|---|
| **Live Web App (Vercel)** | https://tollbooth-three.vercel.app |
| **Main Realm (`gnoweb`)** | https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth |
| **Second Realm (`premiumprompts`)** | https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/premiumprompts |
| **Reusable Package (`p/meter`)** | `gno.land/p/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/meter` |
| **RPC Endpoint** | `https://rpc.latest.testnets.gno.land:443` (`chainId: onyx-1`) |

---

## Architecture

```
┌────────────┐  1. request     ┌──────────────┐  2. 402 challenge  ┌────────────────────┐
│  AI Agent  │ ──────────────► │  MCP Bridge  │ ◄───────────────── │ Demo Paid API      │
│ (IDE/LLM)  │                 │ (payingFetch)│                    │ (5-line paywall()) │
└────────────┘                 └──────┬───────┘                    └─────────┬──────────┘
                                      │ 3. Charge(callID)                    │ 4. IsPaid()
                                      ▼                                      ▼
                             ┌───────────────────────────────────────────────────────────┐
                             │ r/tollbooth/tollbooth  ──imports──►  p/tollbooth/meter    │
                             │  • Escrow vault (Deposit / Withdraw)                      │
                             │  • Guardrails (Authorize / Revoke / DailyCap)             │
                             │  • On-chain gnoweb SVG Render("") / Render("u/<addr>")    │
                             └───────────────────────────────────────────────────────────┘
```

### Repository Structure
| Path | Description |
|---|---|
| `p/meter/` | Reusable Gno ledger package (`Account`, `Allowance`, `Receipt`, `Charge`, `IsPaid`, `CheckInvariant`) |
| `r/tollbooth/` | Main Gno realm (`Deposit`, `Withdraw`, `Authorize`, `Revoke`, `RegisterProvider`, `Charge`, `ClaimEarnings`, `Render` SVG) |
| `r/premiumprompts/` | Second Gno realm importing `p/tollbooth/meter` — proves real cross-realm composability |
| `bridge/` | TypeScript HTTP 402 `paywall()` SDK, `payingFetch()` client, `GnokeyPayer`, Demo API, and MCP server (`@modelcontextprotocol/sdk`) |
| `web/` | Next.js + TypeScript + Tailwind fintech SaaS web app (Landing + 9-module Dashboard with Demo & Live Gno RPC adapters) |
| `video/` | Remotion + Playwright automated 1080p demo video pipeline (`video/out/tollbooth-demo.mp4`) |
| `scripts/` | `gnotest.ps1`, `stage.ps1`, and `e2e.ps1` (full on-chain verification against `gnodev`) |

---

## Quick Start

### 1. Run Gno Contract Tests
**macOS / Linux:**
```bash
./scripts/gnotest.sh
```
**Windows (PowerShell):**
```powershell
.\scripts\gnotest.ps1
```
Runs unit tests for `p/tollbooth/meter`, `r/tollbooth/tollbooth`, and `r/tollbooth/premiumprompts`.

### 2. Deploy to Gno.land Testnet (`onyx-1`)
```bash
./scripts/deploy-testnet.sh <your-gnokey-name> https://rpc.latest.testnets.gno.land:443 onyx-1
```
Stages namespaces, runs `gno test`, deploys `p/meter` → `r/tollbooth` → `r/premiumprompts` in dependency order, and seeds initial on-chain state.

### 3. 5-Minute Integration (`p/meter` in Your Own Realm)
```go
import "gno.land/p/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/meter"

var ledger, _ = meter.New(100) // 1% protocol fee (100 bps)
ledger.Deposit(owner, 5_000_000)
ledger.Authorize(owner, agent, 30_000, 100_000) // MaxPerCall, DailyCap
receipt, err := ledger.Charge(owner, agent, provider, 10_000, callID, now)
```

### 3. Bridge (402 Paywall + MCP Server)
```powershell
cd bridge
npm test      # unit tests (402 challenge -> Charge -> IsPaid -> replay blocked)
npm run e2e   # real 402 flow against local gnodev
```

### 4. Web App (`web/`)
```powershell
cd web
npm run dev
```
Open `http://127.0.0.1:3000`. Switch between **Demo mode** and **Live (Gno RPC)** in the top bar.

### 5. Automated Demo Video (`video/`)
```powershell
cd video
npm run render
```

---

## Retention & Ecosystem Roadmap
1. **Publish `p/tollbooth/meter`** as a standalone metering primitive with a 5-minute integration guide for Gno realm builders.
2. **Ecosystem integrations**: Onboard additional consumer realms (following `r/tollbooth/premiumprompts`) and MCP tool providers.
3. **Mainnet readiness**: Multi-token GRC20 metering support, streaming micro-settlements, and Adena-signed agent session keys.
