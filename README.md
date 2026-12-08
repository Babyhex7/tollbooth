# Tollbooth — Pay-per-Call Payment Rail for AI Agents on Gno.land

**"One Balance. Every Agent. Pay Per Call."**

Tollbooth is prepaid payment infrastructure on Gno.land enabling autonomous AI agents to pay REST APIs and MCP tools per call using GNOT, with contract-enforced spending guardrails (`MaxPerCall`, `DailyCap`), anti-replay `callID` receipts, and trustless HTTP 402 verification.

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
```powershell
.\scripts\gnotest.ps1
```
Runs unit tests for `p/tollbooth/meter`, `r/tollbooth/tollbooth`, and `r/tollbooth/premiumprompts`.

### 2. Local Chain (`gnodev`) + On-chain E2E
```powershell
.\scripts\stage.ps1 -NS g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5
cd devnode
..\bin\gnodev.exe local -no-watch -paths "gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/tollbooth,gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/premiumprompts"
```
In another terminal:
```powershell
.\scripts\e2e.ps1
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
