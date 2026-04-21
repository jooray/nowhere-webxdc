# nowhere-webxdc

A [WebXDC](https://webxdc.org) packaging of the [nowhere](https://github.com/5t34k/nowhere) offline URL renderer — turns any Delta Chat group into a zero-server space for sharing messages, events, drops, and SVG art.

## Why this is cool

**nowhere** is an unusual web app: the full site payload (text, SVG, event metadata, whatever) is base64url + DEFLATE encoded and stuffed into the URL fragment. Rendering is 100 % client-side — paste a `https://nowhr.xyz/s#…` link, and the page reconstructs itself from the hash. No database, no server state.

That property makes it a natural fit for [WebXDC](https://webxdc.org), where apps run sandboxed **without internet access**. This wrapper bundles the nowhere renderer as a `.xdc` file you drop into a Delta Chat conversation. From then on:

- **Anyone in the chat can create a message or SVG art piece** — no signup, no account. The fragment becomes a Delta Chat status update; recipients see a normal message bubble they can tap to render locally.
- **Every render is offline.** No tracking, no relays, no CDNs. Your chat is the only network involved.
- **Links are portable.** The same fragment works at `nowhr.xyz/s#…` on the open web. You can share in the chat, or copy the link and paste anywhere.

### What works offline (v1)

| type        | support                          |
|-------------|----------------------------------|
| Message     | full render + in-app composer    |
| Art (SVG)   | full render + in-app composer    |
| Event       | full details (no ticket buying)  |
| Drop        | text / code                      |
| Store / Forum / Petition / Fundraiser | "offline mode — action unavailable" fallback (these need a Nostr relay, which the sandbox blocks) |

## What's WebXDC and Delta Chat?

- **[Delta Chat](https://delta.chat)** is a messenger that uses email (SMTP/IMAP) as its transport. No central server, no phone-number signup — any email account works. Chats are end-to-end encrypted.
- **[WebXDC](https://webxdc.org)** is Delta Chat's spec for sandboxed mini-apps. A `.xdc` file is just a zip of static HTML/JS with a `manifest.toml` — Delta Chat opens it inside a WebView with no network access. Apps coordinate state by sending `sendUpdate(...)` payloads which ride over the same email transport as chat messages. It's a neat way to ship collaborative tools (polls, whiteboards, games, or in this case offline site renderers) without running a backend.

## Install & use

1. Grab the latest `nowhere.xdc` from the [Releases](https://github.com/jooray/nowhere-webxdc/releases) page (or build it yourself — see below).
2. In Delta Chat, open any chat and attach `nowhere.xdc` as a file. Send it.
3. Tap the received file to open the app. Inside, you can:
   - **Paste a `nowhr.xyz/s#…` link** — it renders locally.
   - **Create a new message or SVG art** — fill in the form, hit *send to chat*, and it posts as a Delta Chat status update everyone else in the chat can tap to open.
   - **Display / copy the link** — so you can share it outside Delta Chat too.

## Build from source

```bash
# One-time: clone the submodule and install its deps
pnpm run setup

# Build nowhere.xdc in the repo root
pnpm run build

# Preview in the WebXDC simulator
pnpm run dev
```

### Requirements

- Node 20+
- pnpm 9+
- `zip` (macOS/Linux has it; Windows → WSL)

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

1. `scripts/build.sh` copies the override files from `patches/files/` into the upstream submodule — these trim `SitePage.svelte` to the four offline-only site types, add a WebXDC-aware share button, and add in-app create flows for Message and Art.
2. `pnpm --filter @nowhere/web build` produces the static SvelteKit output.
3. `scripts/postprocess.mjs` copies the build into `dist/`, injects a strict meta-CSP (`connect-src 'none'` as defence-in-depth against network calls sneaking in), adds `<script src="webxdc.js">`, and zips everything as `nowhere.xdc`.
4. A trap reverts the upstream submodule so it stays clean.

No fork, no npm publish, no modifications committed to upstream.

## Credits

- Upstream app: [nowhere](https://github.com/5t34k/nowhere) by 5t34k.
- WebXDC spec & Delta Chat: see [webxdc.org](https://webxdc.org) / [delta.chat](https://delta.chat).
