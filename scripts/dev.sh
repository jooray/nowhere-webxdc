#!/usr/bin/env bash
# dev.sh — build and open the WebXDC simulator.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ ! -f nowhere.xdc ] || [ "$(find vendor/nowhere/nowhere/packages/web/src -newer nowhere.xdc -print -quit 2>/dev/null)" != "" ] || [ "$(find patches -newer nowhere.xdc -print -quit 2>/dev/null)" != "" ]; then
	bash scripts/build.sh
fi

echo "==> Launching webxdc-dev simulator on http://localhost:7000"
npx --no-install @webxdc/webxdc-dev run nowhere.xdc 2>/dev/null \
	|| npx @webxdc/webxdc-dev run nowhere.xdc
