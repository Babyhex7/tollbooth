# Tollbooth Web Application

Next.js (App Router) + TypeScript + Tailwind CSS frontend for **Tollbooth**, a prepaid pay-per-call payment rail for AI agents on Gno.land.

## Running Locally

```bash
npm install
npm run dev
```
Open `http://127.0.0.1:3000`.

### Verification Commands
```bash
npx tsc --noEmit
npm run lint
npm run build
npx playwright test
```

## Environment Variables
| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_GNO_RPC` | `http://127.0.0.1:26657` | Gno JSON-RPC endpoint (proxied via `/api/gno/rpc`) |
| `NEXT_PUBLIC_GNO_NAMESPACE` | `g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5` | Deployed realm namespace |
| `NEXT_PUBLIC_GNO_CHAIN_ID` | `dev` | Target Gno chain ID |

## Demo Mode vs. Live (Gno RPC) Mode
- **Demo Mode (`DemoAdapter`)**: Uses `localStorage`-persisted sample data (`src/lib/demo/data.ts`) for instant interactive evaluation. All demo records are clearly labeled `Demo data`.
- **Live Mode (`GnoAdapter`)**: Queries a real Gno.land node via JSON-RPC `abci_query` (`vm/qeval` for `BalanceOf`, `IsPaid`, `PriceOf`, `Allowance`, and `vm/qrender` for the live on-chain `gnoweb` SVG dashboard).
- **Transactions in Live Mode**: Uses the Adena browser wallet (`window.adena.DoContract` with `/vm.m_call`) when installed. If Adena is absent, no fake success is simulated—the UI honestly reports the wallet is unavailable and generates the exact `gnokey maketx call` CLI command for manual broadcast.
