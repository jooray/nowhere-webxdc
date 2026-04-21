// WebXDC build override of the upstream @nowhere/web svelte.config.js.
//
// Changes:
//  - `paths.relative: true` so assets are emitted as "./_app/..." and the
//    runtime `base` is consistent. Necessary because DeltaChat serves the
//    .xdc under a subpath, where absolute "/_app/..." paths 404.
//  - CSP directives removed. SvelteKit's hash-based CSP conflicts with
//    post-build modifications; postprocess.mjs injects a strict CSP
//    (`connect-src 'none'`) that matches the WebXDC sandbox.

import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({
			fallback: 'index.html'
		}),
		paths: {
			relative: true
		}
	}
};

export default config;
