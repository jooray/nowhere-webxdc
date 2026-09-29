# nowhere-webxdc

A [WebXDC](https://webxdc.org) packaging of the [nowhere](https://github.com/5t34k/nowhere) offline URL renderer. Gives any [Delta Chat](https://delta.chat) group a tiny serverless space for messages, events, drops, and SVG art.

<!-- jooray-links:start -->
### More from me

**Related projects**

- [d21poll](https://github.com/jooray/d21poll): plus and minus voting for chat groups, as a WebXDC app
- [html-resource-embedder](https://github.com/jooray/html-resource-embedder): embed media, JS and CSS into one self-contained HTML file

**Full project showcase:** [Nowhere for WebXDC in my project showcase](https://juraj.bednar.io/showcase/#MSG-02), or [all my projects](https://juraj.bednar.io/showcase/).

I write about building things on [my blog](https://juraj.bednar.io/en/blog-en/). I also wrote a cypherpunk novel, [Tamers of Entropy](https://tamersofentropy.net/), and there is a [trailer](https://tamersofentropy.net/#trailer).
<!-- jooray-links:end -->

![nowhere-webxdc rendering a shared link next to Delta Chat](docs/screenshot.jpeg)

For a plain-language walkthrough of how nowhere, Delta Chat, and WebXDC fit together, [read this nowhere page](https://nowhr.xyz/s#jVTtctpWEB399VNc2h-JO0Y2xLGTTKdTfSAwYJvYxtTYpXuRZD6EdWUkCnLu6An6rw-QV8wj9KxIXM9kOtNfXHTP7p49e_Y-1OvLcdNebNyHt6s_0667-aOmTqXjHz8t1sOB_Hg9y2TseK2afXyz114t5fwHqlitWSqkoIa3DsdCJokge35LqWf8_nqaZUl6p_b3Y7WeLs1N_rQriqaKQ6GCQOjV0LhTorB0x6eL99Qa4Lg5NEwxqnh1pKTv4_fTH03TJBL9i64obIDOh8aeUEshY0EXza9nQVF7FSfSj1JBnc4Md9alfu8iN1W8JFerV8tQkHMgM7GWwDhz6p0CVlicGPcikWkWBne4swcMuQ8zfxoGQjFoLXNTFBUPrU_VusRPVIYiHh8l5z5VIG3u7BQV13iF8FXMobMsFWodm-IE6LxPdpWsMcfoOdSFOIVFltTNnoHQW12pHY4qjXcvpdQ1KDTCt12hL5a6noMbZx0N79HdDVIt1ERwK01IgnvqPXABtFj4kMefSqCZYhgH1UxV8SNGysVVYZdAWxZ-pgS112R7kPKsR_YNVCUnyUNu8i11aszvGz2yrqeyNMGBz8MfhOPfXOcFZzhjE_imWk4wf4es41EnL0sdPCFO9_tgriveCc_cBBLzJWspBbe5J8jNM5lwl4JpnXVLqoXFXtOngb62ICw1Amq0WWlabopmDOBVpO7_FRxOHSMD9Y6QJJU5Kgwydh9ZPXpXp1ZUjp8a59uqjH18JOumsPABJionwr6ubtt50d9klk1X42JhzJVaynz_BWpXwCNI-9xX2wIrBjAl-5icAH-gB2TX9YSsM4CvIm50Pimar6knC0e_6RY22Q2mGqXGLvq3tiKjkzgYq43YLuHH6H6WceJO9qKm7l-iNyme5-UcbWUlq-XL-E7t7FQF3fjlNmHQgVLBIuSNurxuinIvWWtQ2ByxLO0zsocYUKmMgViMB2hISt8vKjaanCFdRvpqgAy9Q2TQx9eYmsHLYZHdof6g1H7kuuxLHkkIu263lkuYz9R1r4Zr1Wb-qbeVtuHRJCsfnqMBea2v7sAgdfBIdgTDlDtL52H5QmXi9pnlfzxRDp2cx9hnxH0rDOeXjl91wR857hb_Z_r7-sQ1fgGfkVdn5WBqyMR-upqhPTdcZNLBQpo7H758_uvvn5ufsjPwCPkBsT3gqmKbqHxYERFwBK_wp8WcH-BfE7xEfp4gJFnFkUnNyNj76cM_) — which is itself a live example of the thing, rendered entirely from its URL.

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
