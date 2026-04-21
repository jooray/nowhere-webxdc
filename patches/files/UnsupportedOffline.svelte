<script lang="ts">
	let { siteType }: { siteType: string } = $props();

	const labels: Record<string, string> = {
		store: 'Store',
		discussion: 'Forum',
		petition: 'Petition',
		fundraiser: 'Fundraiser'
	};

	const label = $derived(labels[siteType] ?? siteType);

	function back() {
		window.location.hash = '';
		window.location.reload();
	}
</script>

<main class="offline-shell">
	<button class="nav-back" onclick={back}><span class="arr-left">←</span> try another link</button>
	<div class="composition">
		<div class="wordmark">{label} &mdash; online only</div>
		<p class="desc">This link is a <strong>{label.toLowerCase()}</strong>, which relies on the Nostr network to post, fetch, or settle payments.</p>
		<p class="hint">Delta Chat's WebXDC sandbox has no internet access, so this renderer can't load it. Open the same link in a regular browser at nowhr.xyz to use it.</p>
	</div>
	<footer class="offline-footer">offline renderer &middot; no network</footer>
</main>

<style>
	.offline-shell {
		--bg:     #fafaf8;
		--ink:    #1a1a1a;
		--ink-60: rgba(26,26,26,0.60);
		--ink-35: rgba(26,26,26,0.35);
		--serif:  Georgia, 'Times New Roman', Times, serif;

		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		padding: 0 1.75rem;
		text-align: center;
		background: var(--bg);
	}

	:global(html):has(.offline-shell) { background-color: #fafaf8 !important; }
	:global(body):has(.offline-shell) { background-color: #fafaf8 !important; }

	.composition {
		width: 100%;
		max-width: 440px;
	}

	.wordmark {
		font-size: clamp(1.5rem, 5vw, 2.25rem);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.1;
		color: var(--ink);
		margin-bottom: clamp(1rem, 2.5vh, 1.5rem);
	}

	.desc {
		font-family: var(--serif);
		font-size: clamp(0.9rem, 2.5vw, 1.0625rem);
		color: var(--ink-60);
		line-height: 1.6;
		margin-bottom: 0.75rem;
	}

	.hint {
		font-family: var(--serif);
		font-size: 0.8125rem;
		color: var(--ink-35);
		line-height: 1.6;
	}

	.nav-back {
		position: fixed;
		top: 1rem;
		left: 1.5rem;
		font-size: 0.75rem;
		color: var(--ink-35);
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		letter-spacing: 0.01em;
		transition: color 0.15s;
	}

	.nav-back:hover { color: var(--ink); }

	.arr-left { position: relative; top: -0.05em; }

	.offline-footer {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 1.5rem 1.75rem;
		font-family: var(--serif);
		font-size: 0.8125rem;
		color: var(--ink-35);
		text-align: center;
	}
</style>
