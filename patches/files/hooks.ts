// WebXDC build: DeltaChat serves the .xdc under a subpath (something like
// /app-uuid/index.html), which doesn't match any SvelteKit route and triggers
// the built-in 404. We don't use client-side routing at all in this build — the
// single entry point renders SitePage and everything else happens via
// window.location.hash — so collapse every pathname to "/" and let the root
// route handle it.
export function reroute() {
	return '/';
}
