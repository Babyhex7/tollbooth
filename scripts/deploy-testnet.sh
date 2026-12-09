#!/usr/bin/env bash
set -euo pipefail

# Deploy Tollbooth (p/meter, r/tollbooth, r/premiumprompts) to Gno.land testnet
# and seed initial transactions so the gnoweb SVG dashboard is live.
#
# Usage:
#   ./scripts/deploy-testnet.sh <gnokey-name> [rpc-url] [chain-id]
# Example:
#   ./scripts/deploy-testnet.sh deployer https://rpc.latest.testnets.gno.land:443 onyx-1

KEY_NAME="${1:-}"
RPC="${2:-https://rpc.latest.testnets.gno.land:443}"
CHAIN_ID="${3:-onyx-1}"
ADMIN_OVERRIDE="${4:-${ADMIN_ADDR:-}}"
GNOKEY_PASS="${GNOKEY_PASS:-}"

run_gnokey() {
  if [[ -n "$GNOKEY_PASS" ]]; then
    printf "%s\n" "$GNOKEY_PASS" | gnokey "$@" -insecure-password-stdin
  else
    gnokey "$@"
  fi
}

if [[ -z "$KEY_NAME" ]]; then
  echo "Usage: $0 <gnokey-name> [rpc-url] [chain-id]"
  echo "Tip: create/import your key first with:"
  echo "  gnokey add deployer --recover"
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$PATH:$HOME/go/bin:/usr/local/go/bin:/opt/homebrew/bin"

for bin in gno gnokey; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "Error: '$bin' not found in PATH." >&2
    exit 1
  fi
done

if [[ -z "${GNOROOT:-}" ]]; then
  if [[ -d "$HOME/.gno-src" ]]; then
    export GNOROOT="$HOME/.gno-src"
  elif [[ -d "$ROOT/_gno_src" ]]; then
    export GNOROOT="$ROOT/_gno_src"
  else
    echo "Error: GNOROOT not set and ~/.gno-src not found." >&2
    exit 1
  fi
fi

# Resolve g1... address from gnokey
ADDR="$(gnokey list | awk -v k="$KEY_NAME" '$0 ~ "\\. " k " " { for (i=1;i<=NF;i++) if ($i ~ /^g1[a-z0-9]+$/) print $i }')"
if [[ -z "$ADDR" ]]; then
  echo "Error: key '$KEY_NAME' not found in gnokey. Run: gnokey add $KEY_NAME --recover" >&2
  exit 1
fi

echo "==> Deployer key : $KEY_NAME ($ADDR)"
echo "==> Remote RPC   : $RPC"
echo "==> Chain ID     : $CHAIN_ID"

echo ""
echo "==> Checking balance..."
BAL_OUT="$(gnokey query "bank/balances/$ADDR" -remote "$RPC" 2>&1 || true)"
echo "$BAL_OUT"
if ! echo "$BAL_OUT" | grep -q "ugnot"; then
  echo ""
  echo "Your address has 0 GNOT on $CHAIN_ID."
  echo "Claim free testnet GNOT at https://faucet.gno.land for: $ADDR"
  exit 1
fi

# Stage under user's g1 address namespace
STAGE_DIR="$ROOT/_deploy_staging"
rm -rf "$STAGE_DIR"
for d in p r; do
  mkdir -p "$STAGE_DIR/$d/$ADDR"
  cp -R "$ROOT/$d/"* "$STAGE_DIR/$d/$ADDR/"
done

ADMIN_TARGET="${ADMIN_OVERRIDE:-$ADDR}"
echo "==> Admin address  : $ADMIN_TARGET"

# Rewrite imports/gnomod.toml namespace & admin address
find "$STAGE_DIR" -type f \( -name '*.gno' -o -name 'gnomod.toml' \) -print0 | while IFS= read -r -d '' f; do
  sed -i.bak \
    -e "s|gno.land/p/tollbooth/|gno.land/p/$ADDR/|g" \
    -e "s|gno.land/r/tollbooth/|gno.land/r/$ADDR/|g" \
    -e "s|var admin address = \"g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5\"|var admin address = \"$ADMIN_TARGET\"|g" \
    "$f"
  rm -f "$f.bak"
done

echo ""
echo "==> Running unit tests on staged packages..."
EX="$GNOROOT/examples/gno.land"
for d in p r; do
  rm -rf "$EX/$d/$ADDR"
  mkdir -p "$EX/$d/$ADDR"
  cp -R "$STAGE_DIR/$d/$ADDR/"* "$EX/$d/$ADDR/"
done
(cd "$GNOROOT/examples" && gno test -v "./gno.land/p/$ADDR/meter" "./gno.land/r/$ADDR/tollbooth" "./gno.land/r/$ADDR/premiumprompts")

echo ""
echo "==> Step 1/3: Deploying p/$ADDR/meter..."
run_gnokey maketx addpkg \
  --pkgpath "gno.land/p/$ADDR/meter" \
  --pkgdir "$STAGE_DIR/p/$ADDR/meter" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "50000000" \
  --broadcast \
  --chainid "$CHAIN_ID" \
  --remote "$RPC" \
  "$KEY_NAME"

echo ""
echo "==> Step 2/3: Deploying r/$ADDR/tollbooth..."
run_gnokey maketx addpkg \
  --pkgpath "gno.land/r/$ADDR/tollbooth" \
  --pkgdir "$STAGE_DIR/r/$ADDR/tollbooth" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "50000000" \
  --broadcast \
  --chainid "$CHAIN_ID" \
  --remote "$RPC" \
  "$KEY_NAME"

echo ""
echo "==> Step 3/3: Deploying r/$ADDR/premiumprompts..."
run_gnokey maketx addpkg \
  --pkgpath "gno.land/r/$ADDR/premiumprompts" \
  --pkgdir "$STAGE_DIR/r/$ADDR/premiumprompts" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "50000000" \
  --broadcast \
  --chainid "$CHAIN_ID" \
  --remote "$RPC" \
  "$KEY_NAME"

echo ""
echo "==> Seeding initial on-chain state (Deposit + RegisterProvider)..."
REALM="gno.land/r/$ADDR/tollbooth"
run_gnokey maketx call \
  --pkgpath "$REALM" \
  --func "Deposit" \
  --send "2000000ugnot" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "10000000" \
  --broadcast \
  --chainid "$CHAIN_ID" \
  --remote "$RPC" \
  "$KEY_NAME"

run_gnokey maketx call \
  --pkgpath "$REALM" \
  --func "RegisterProvider" \
  --args "market-summary" \
  --args "10000" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "10000000" \
  --broadcast \
  --chainid "$CHAIN_ID" \
  --remote "$RPC" \
  "$KEY_NAME"

echo ""
echo "=========================================="
echo " DEPLOYMENT COMPLETE!"
echo "=========================================="
echo "Namespace : $ADDR"
echo "gnoweb    : https://gno.land/r/$ADDR/tollbooth (or testnet gnoweb)"
echo "Realm     : gno.land/r/$ADDR/tollbooth"
echo "Package   : gno.land/p/$ADDR/meter"
echo "Prompts   : gno.land/r/$ADDR/premiumprompts"
echo ""
echo "Add to web/.env.local:"
echo "NEXT_PUBLIC_GNO_RPC=$RPC"
echo "NEXT_PUBLIC_GNO_NAMESPACE=$ADDR"
echo "NEXT_PUBLIC_GNO_CHAIN_ID=$CHAIN_ID"
