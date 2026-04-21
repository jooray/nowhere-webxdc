#!/usr/bin/env bash
# build.sh — apply file overrides, build upstream @nowhere/web, post-process, zip as .xdc.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UPSTREAM="$ROOT/vendor/nowhere"
WEB="$UPSTREAM/nowhere/packages/web"
SITE_PAGE_REL="nowhere/packages/web/src/lib/pages/SitePage.svelte"
UNSUP_REL="nowhere/packages/web/src/lib/renderer/components/UnsupportedOffline.svelte"
SHARE_REL="nowhere/packages/web/src/lib/renderer/components/ShareButton.svelte"
CREATE_MSG_REL="nowhere/packages/web/src/lib/renderer/components/CreateMessage.svelte"
CREATE_ART_REL="nowhere/packages/web/src/lib/renderer/components/CreateArt.svelte"
ROOT_PAGE_REL="nowhere/packages/web/src/routes/+page.svelte"
SVELTE_CONFIG_REL="nowhere/packages/web/svelte.config.js"
HOOKS_REL="nowhere/packages/web/src/hooks.ts"

if [ ! -d "$WEB" ]; then
	echo "error: $WEB not found. Run: pnpm run setup" >&2
	exit 1
fi

cd "$UPSTREAM"

# Fail loudly if the submodule has uncommitted work — we don't want to clobber it on cleanup.
for f in "$SITE_PAGE_REL" "$ROOT_PAGE_REL" "$SVELTE_CONFIG_REL"; do
	if ! git diff --quiet -- "$f" 2>/dev/null; then
		echo "error: $f has uncommitted changes in the submodule. Commit or stash first." >&2
		exit 1
	fi
done

restore_upstream() {
	cd "$UPSTREAM"
	git checkout -- "$SITE_PAGE_REL" "$ROOT_PAGE_REL" "$SVELTE_CONFIG_REL" 2>/dev/null || true
	rm -f "$UNSUP_REL" "$SHARE_REL" "$CREATE_MSG_REL" "$CREATE_ART_REL" "$HOOKS_REL"
}
trap restore_upstream EXIT

echo "==> Applying WebXDC overrides to upstream"
cp "$ROOT/patches/files/SitePage.svelte"           "$UPSTREAM/$SITE_PAGE_REL"
cp "$ROOT/patches/files/UnsupportedOffline.svelte" "$UPSTREAM/$UNSUP_REL"
cp "$ROOT/patches/files/ShareButton.svelte"        "$UPSTREAM/$SHARE_REL"
cp "$ROOT/patches/files/CreateMessage.svelte"      "$UPSTREAM/$CREATE_MSG_REL"
cp "$ROOT/patches/files/CreateArt.svelte"          "$UPSTREAM/$CREATE_ART_REL"
cp "$ROOT/patches/files/root-page.svelte"          "$UPSTREAM/$ROOT_PAGE_REL"
cp "$ROOT/patches/files/svelte.config.js"          "$UPSTREAM/$SVELTE_CONFIG_REL"
cp "$ROOT/patches/files/hooks.ts"                  "$UPSTREAM/$HOOKS_REL"

echo "==> Building @nowhere/web (SvelteKit adapter-static)"
pnpm --filter @nowhere/web build

echo "==> Post-processing build output"
cd "$ROOT"
rm -rf dist
node scripts/postprocess.mjs "$WEB/build" "$ROOT/dist"

echo "==> Zipping as nowhere.xdc"
rm -f "$ROOT/nowhere.xdc"
(cd "$ROOT/dist" && zip -qr "$ROOT/nowhere.xdc" . -x "*.DS_Store")

SIZE=$(du -h "$ROOT/nowhere.xdc" | awk '{print $1}')
echo
echo "Built: nowhere.xdc ($SIZE)"
