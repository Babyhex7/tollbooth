#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$PATH:$HOME/go/bin:/usr/local/go/bin:/opt/homebrew/bin"

if [[ -z "${GNOROOT:-}" ]]; then
  if [[ -d "$ROOT/_gno_src" ]]; then
    export GNOROOT="$ROOT/_gno_src"
  elif [[ -d "$HOME/.gno-src" ]]; then
    export GNOROOT="$HOME/.gno-src"
  else
    echo "Error: GNOROOT not set and neither _gno_src nor ~/.gno-src found." >&2
    exit 1
  fi
fi

EX="$GNOROOT/examples/gno.land"
for d in p r; do
  rm -rf "$EX/$d/tollbooth"
  mkdir -p "$EX/$d/tollbooth"
  cp -R "$ROOT/$d/"* "$EX/$d/tollbooth/"
done

cd "$GNOROOT/examples"
if [[ $# -gt 0 ]]; then
  gno test -v "$@"
else
  gno test -v \
    ./gno.land/p/tollbooth/meter \
    ./gno.land/r/tollbooth/tollbooth \
    ./gno.land/r/tollbooth/premiumprompts
fi
