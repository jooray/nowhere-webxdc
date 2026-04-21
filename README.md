# nowhere-webxdc

A [WebXDC](https://webxdc.org) packaging of the [nowhere](https://github.com/5t34k/nowhere) offline URL renderer. Gives any [Delta Chat](https://delta.chat) group a tiny serverless space for messages, events, drops, and SVG art.

![nowhere-webxdc rendering a shared link next to Delta Chat](docs/screenshot.jpeg)

## Why this is interesting

nowhere has an unusual trick: the full site payload (text, SVG, event metadata, whatever) is base64 + deflate + JSON stuffed into the URL fragment. Rendering is 100% client-side. Paste a `https://nowhr.xyz/s#…` link and the page reconstructs itself from the hash.

That property makes it a natural fit for [WebXDC](https://webxdc.org), where apps run sandboxed with internet access blocked at the WebView level. This wrapper bundles the nowhere renderer as a `.xdc` file you drop into a Delta Chat conversation. From then on:

- Anyone in the chat can create a message or an SVG art piece inside the app. The fragment goes out as a Delta Chat status update, and everyone else sees a normal message bubble they can tap to render.
- Every render happens locally. Your chat is the transport, and that's the only network involved.
- Links are portable: the same fragment opens on `nowhr.xyz/s#…` in any browser, so you can share in chat or copy the URL and paste it wherever you like.

### What works offline (v1)

| type        | support                          |
|-------------|----------------------------------|
| Message     | full render + in-app composer    |
| Art (SVG)   | full render + in-app composer    |
| Event       | full details (no ticket buying)  |
| Drop        | text / code                      |
| Store / Forum / Petition / Fundraiser | "offline mode — action unavailable" fallback (they need a Nostr relay the sandbox blocks) |

## What's WebXDC and Delta Chat?

[Delta Chat](https://delta.chat) is a messenger that uses email (SMTP/IMAP) as its transport. You sign in with any email account and chats are end-to-end encrypted. There is no central server to register with, and no phone number to hand over.

[WebXDC](https://webxdc.org) is Delta Chat's spec for sandboxed mini-apps. A `.xdc` file is a zip of static HTML/JS plus a `manifest.toml`. Delta Chat opens it inside a WebView with the network disabled. Apps coordinate state via `sendUpdate(...)` payloads that travel over the same email transport as ordinary chat messages, which is how you get collaborative tools (polls, whiteboards, games, or in this case offline site renderers) without running a backend.

## Install & use

1. Grab the latest `nowhere.xdc` from the [Releases](https://github.com/jooray/nowhere-webxdc/releases) page. If you'd rather build from source, see below.
2. In Delta Chat, open a chat, attach `nowhere.xdc` as a file, and send it.
3. Tap the received file to open the app. Inside, you can:
   - Paste a `nowhr.xyz/s#…` link to render it locally.
   - Fill out the message or SVG composer and hit *send to chat* — it posts as a Delta Chat status update that everyone else can tap to open.
   - Toggle *display link* when you want the raw URL to copy out of the sandbox.

## Build from source

```bash
# One-time: clone the submodule and install its deps
pnpm run setup

# Build nowhere.xdc in the repo root
pnpm run build

# Preview in the WebXDC simulator
pnpm run dev
```

Needs Node 20+, pnpm 9+, and `zip` (macOS and Linux have it; on Windows use WSL).

### Updating the upstream

```bash
git submodule update --remote vendor/nowhere
pnpm run build
```

If upstream's `SitePage.svelte` has moved, the override in `patches/files/` may need refreshing.

## Repo layout

```
.
├── vendor/nowhere/      # git submodule → github.com/5t34k/nowhere (upstream)
├── patches/files/       # Svelte components that override upstream at build time
├── webxdc/              # manifest.toml + icon.png
├── scripts/             # setup / build / dev wrappers
└── dist/ nowhere.xdc    # produced by `pnpm run build`
```

## How it works

1. `scripts/build.sh` copies the override files from `patches/files/` into the upstream submodule. These trim `SitePage.svelte` to the four offline-decodable site types, add a WebXDC-aware share button, and add the in-app Message and Art composers.
2. `pnpm --filter @nowhere/web build` produces the static SvelteKit output.
3. `scripts/postprocess.mjs` copies the build into `dist/`, injects a strict meta-CSP (with `connect-src 'none'` as defence-in-depth against stray network calls), adds `<script src="webxdc.js">` so the sandbox exposes `window.webxdc`, and zips everything as `nowhere.xdc`.
4. A bash trap reverts the upstream submodule so it stays clean after the build finishes.

The upstream repo is never forked and nothing is published to npm. The wrapper is self-contained.

## License

AGPL-3.0-or-later, matching the upstream nowhere project. See `LICENSE`.

## Credits

- Upstream app: [nowhere](https://github.com/5t34k/nowhere) by 5t34k.
- WebXDC spec and Delta Chat: [webxdc.org](https://webxdc.org) and [delta.chat](https://delta.chat).
