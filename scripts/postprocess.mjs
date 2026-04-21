#!/usr/bin/env node
// postprocess.mjs — copy the SvelteKit build output into dist/, inject a strict
// meta-CSP into every HTML file, and drop in manifest.toml + icon.png.
//
// Usage: node scripts/postprocess.mjs <source-build-dir> <dest-dir>

import { cp, readFile, writeFile, readdir, stat, mkdir, copyFile } from 'node:fs/promises';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , srcArg, dstArg] = process.argv;
if (!srcArg || !dstArg) {
	console.error('usage: postprocess.mjs <source-build-dir> <dest-dir>');
	process.exit(2);
}

const SRC = resolve(srcArg);
const DST = resolve(dstArg);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Strict CSP matching WebXDC's "no network" guarantee.
// SvelteKit emits inline hydration scripts, so 'unsafe-inline' on script-src is required.
// 'unsafe-eval' is needed for Svelte's dev-time tooling and a handful of runtime checks.
// connect-src 'none' blocks fetch/XHR/WebSocket — defense-in-depth even if upstream code
// attempts a relay call.
const CSP = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline' 'unsafe-eval'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob:",
	"font-src 'self' data:",
	"media-src 'self' data: blob:",
	"connect-src 'none'",
	"frame-src 'none'",
	"object-src 'none'",
	"base-uri 'self'"
].join('; ');

const CSP_META = `<meta http-equiv="Content-Security-Policy" content="${CSP}">`;

// WebXDC hosts (DeltaChat Desktop 2.49+, mobile) expose webxdc_internal /
// webxdc_custom as low-level hooks and expect the app to reference webxdc.js
// from the package root. The host intercepts that request and serves its own
// shim that wires up window.webxdc from those internals. Without this tag,
// window.webxdc is never set even though the runtime is active.
const WEBXDC_SCRIPT = `<script src="webxdc.js"></script>`;

async function walk(dir) {
	const entries = await readdir(dir, { withFileTypes: true });
	const out = [];
	for (const entry of entries) {
		const p = join(dir, entry.name);
		if (entry.isDirectory()) out.push(...await walk(p));
		else out.push(p);
	}
	return out;
}

async function injectCsp(htmlPath) {
	let html = await readFile(htmlPath, 'utf8');
	// Strip any pre-existing CSP meta tag. SvelteKit emits a hash-based CSP
	// with a sha256 of the inline bootstrap script — but we rewrite that script
	// below (base: "" → base: "."), which invalidates the hash. Simpler to drop
	// the upstream CSP entirely and rely on our own + the WebXDC sandbox.
	html = html.replace(
		/\s*<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/gi,
		''
	);
	// Inject our CSP and the webxdc.js bootstrap right after <head>.
	// webxdc.js must load before SvelteKit's bundle so window.webxdc exists
	// by the time onMount runs.
	const headInject = `\n\t${CSP_META}\n\t${WEBXDC_SCRIPT}`;
	let patched;
	if (html.includes('<head>')) {
		patched = html.replace('<head>', `<head>${headInject}`);
	} else if (html.match(/<head[^>]*>/)) {
		patched = html.replace(/<head([^>]*)>/, (_, attrs) => `<head${attrs}>${headInject}`);
	} else {
		patched = CSP_META + '\n' + WEBXDC_SCRIPT + '\n' + html;
	}
	await writeFile(htmlPath, patched);
}

// Belt-and-suspenders: even with SvelteKit's paths.relative=true, rewrite any
// lingering absolute "/_app/..." references to "./_app/...". No-op if the
// svelte.config override is in place.
async function makeRelative(htmlPath) {
	let html = await readFile(htmlPath, 'utf8');
	const before = html;
	html = html.replace(/(href|src)="\/_app\//g, '$1="./_app/');
	html = html.replace(/import\("\/_app\//g, 'import("./_app/');
	if (html !== before) await writeFile(htmlPath, html);
}

console.log(`  src: ${SRC}`);
console.log(`  dst: ${DST}`);

await mkdir(DST, { recursive: true });
await cp(SRC, DST, { recursive: true });

const htmlFiles = (await walk(DST)).filter((p) => p.endsWith('.html'));
for (const f of htmlFiles) {
	await injectCsp(f);
	await makeRelative(f);
	console.log(`  csp + rel → ${relative(DST, f)}`);
}

await copyFile(join(ROOT, 'webxdc', 'manifest.toml'), join(DST, 'manifest.toml'));
await copyFile(join(ROOT, 'webxdc', 'icon.png'), join(DST, 'icon.png'));
console.log('  manifest.toml, icon.png copied');

// WebXDC requires index.html at root of the zip. SvelteKit adapter-static puts
// the landing route at build/ root when prerendered — verify.
try {
	await stat(join(DST, 'index.html'));
} catch {
	console.error('error: index.html not found at dist root. Check SvelteKit prerender config.');
	process.exit(1);
}

console.log('  ok');
