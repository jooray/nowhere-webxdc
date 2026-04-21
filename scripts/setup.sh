#!/usr/bin/env bash
# setup.sh — one-time initialization: clone upstream submodule, install its deps.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ ! -f vendor/nowhere/.git ] && [ ! -d vendor/nowhere/.git ]; then
	echo "==> Initializing upstream submodule"
	git submodule update --init --recursive
else
	echo "==> Submodule already initialized"
fi

echo "==> Installing upstream dependencies (this takes a minute the first time)"
cd vendor/nowhere
if command -v pnpm >/dev/null 2>&1; then
	pnpm install
else
	echo "error: pnpm not found. Install pnpm (https://pnpm.io/installation) and re-run." >&2
	exit 1
fi

echo
echo "Setup complete. Next:"
echo "  pnpm run build   # produces nowhere.xdc"
echo "  pnpm run dev     # opens the WebXDC simulator"
