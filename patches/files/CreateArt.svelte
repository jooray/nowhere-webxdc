<script lang="ts">
	import { encodeArt, CURRENT_VERSION } from '@nowhere/codec';
	import type { ArtData, Tag } from '@nowhere/codec';

	let { onclose }: { onclose: () => void } = $props();

	const STARTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="#fafaf8"/>
  <circle cx="100" cy="100" r="60" fill="none" stroke="#1a1a1a" stroke-width="1.5"/>
  <text x="100" y="108" text-anchor="middle"
        font-family="Georgia, serif" font-size="20" fill="#1a1a1a">nowhere</text>
</svg>`;

	let title = $state('');
	let svgSource = $state(STARTER_SVG);
	let status = $state<'' | 'sent' | 'error'>('');
	let errMsg = $state('');
	let linkShown = $state(false);

	const fragmentResult = $derived.by(() => {
		if (!svgSource.trim()) return null;
		try {
			const tags: Tag[] = [];
			const data: ArtData = {
				version: CURRENT_VERSION,
				siteType: 'art',
				name: title.trim(),
				svg: svgSource,
				tags
			};
			return encodeArt(data);
		} catch {
			return null;
		}
	});

	const hasWebxdc = $derived(
		typeof window !== 'undefined' && !!(window as any).webxdc
	);

	function validate(): boolean {
		errMsg = '';
		if (!svgSource.trim()) { errMsg = 'SVG required'; return false; }
		if (!fragmentResult) { errMsg = 'could not encode — check the SVG'; return false; }
		return true;
	}

	function send() {
		if (!validate()) return;
		const xdc = (window as any).webxdc;
		if (!xdc?.sendUpdate) {
			errMsg = 'webxdc not available';
			status = 'error';
			return;
		}
		const fragment = fragmentResult!.fragment;
		const selfName: string = xdc.selfName || 'someone';
		const t = title.trim();
		const subject = t ? `"${t}"` : 'a nowhere art';
		try {
			xdc.sendUpdate(
				{
					payload: { hash: fragment, ts: Date.now() },
					info: `${selfName} shared ${subject}`,
					summary: t || 'nowhere art',
					document: 'Nowhere',
					href: `index.html#${fragment}`
				},
				`nowhere · art · ${t || 'untitled'}`
			);
			status = 'sent';
			setTimeout(() => onclose(), 900);
		} catch (e: any) {
			console.error('sendUpdate failed', e);
			status = 'error';
			errMsg = String(e?.message || e);
		}
	}

	function toggleLink() {
		if (!validate()) return;
		linkShown = !linkShown;
	}

	function selectOnFocus(e: FocusEvent) {
		const target = e.currentTarget as HTMLInputElement;
		target.select();
	}

	const fullUrl = $derived(
		fragmentResult ? `https://nowhr.xyz/s#${fragmentResult.fragment}` : ''
	);

	function preview() {
		if (!validate()) return;
		window.location.hash = fragmentResult!.fragment;
	}
</script>

<main class="create-shell">
	<button class="nav-back" onclick={onclose}><span class="arr-left">←</span> cancel</button>

	<div class="create-form">
		<h1 class="form-title">new art</h1>

		<label class="field">
			<span class="label">title <span class="muted">(optional)</span></span>
			<input class="input" type="text" bind:value={title} maxlength="80" placeholder="e.g. untitled" />
		</label>

		<label class="field">
			<span class="label">SVG source</span>
			<textarea
				class="textarea"
				bind:value={svgSource}
				rows="12"
				spellcheck="false"
				placeholder="<svg>..."
			></textarea>
		</label>

		<div class="preview-box" aria-label="SVG preview">
			{#if svgSource.trim()}
				{@html svgSource}
			{:else}
				<span class="preview-empty">preview</span>
			{/if}
		</div>

		<div class="meta-row">
			<span class="meta">
				{#if fragmentResult}
					url length: {fragmentResult.length}
					{#if fragmentResult.warn} <span class="warn">(long — may not fit some sharing paths)</span>{/if}
				{:else}
					&nbsp;
				{/if}
			</span>
		</div>

		{#if errMsg}
			<div class="error">{errMsg}</div>
		{/if}

		<div class="actions">
			<button class="btn btn-ghost" onclick={preview} disabled={!fragmentResult}>preview full</button>
			<button class="btn btn-ghost" onclick={toggleLink} disabled={!fragmentResult}>
				{linkShown ? 'hide link' : 'display link'}
			</button>
			{#if hasWebxdc}
				<button class="btn btn-primary" onclick={send} disabled={!fragmentResult || status === 'sent'}>
					{#if status === 'sent'}✓ sent{:else}send to chat<span class="arr">↗</span>{/if}
				</button>
			{/if}
		</div>

		{#if linkShown && fullUrl}
			<div class="link-display">
				<span class="label">link <span class="muted">(select &amp; copy)</span></span>
				<input
					class="input link-input-display"
					type="text"
					readonly
					value={fullUrl}
					onfocus={selectOnFocus}
					onclick={selectOnFocus}
				/>
			</div>
		{/if}
	</div>
</main>

<style>
	.create-shell {
		--bg:       #fafaf8;
		--ink:      #1a1a1a;
		--ink-60:   rgba(26,26,26,0.60);
		--ink-35:   rgba(26,26,26,0.35);
		--ink-15:   rgba(26,26,26,0.09);
		--serif:    Georgia, 'Times New Roman', Times, serif;
		--mono:     ui-monospace, 'SF Mono', 'Cascadia Code', 'Courier New', monospace;

		min-height: 100vh;
		padding: 3.5rem 1.5rem 2rem;
		background: var(--bg);
		color: var(--ink);
	}

	:global(html):has(.create-shell) { background-color: #fafaf8 !important; }
	:global(body):has(.create-shell) { background-color: #fafaf8 !important; }

	.nav-back {
		position: fixed;
		top: 1rem;
		left: 1.5rem;
		z-index: 10;
		font-family: var(--mono);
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

	.create-form { max-width: 520px; margin: 0 auto; }

	.form-title {
		font-family: var(--serif);
		font-size: clamp(1.5rem, 4vw, 2rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		margin: 0 0 1.75rem;
		color: var(--ink);
	}

	.field { display: block; margin-bottom: 1.25rem; }

	.label {
		display: block;
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--ink-60);
		margin-bottom: 0.4rem;
		letter-spacing: 0.02em;
	}
	.muted { color: var(--ink-35); }

	.input, .textarea {
		width: 100%;
		font-family: var(--mono);
		color: var(--ink);
		background: none;
		outline: none;
		letter-spacing: 0.01em;
		transition: border-color 0.15s;
		box-sizing: border-box;
	}

	.input {
		font-size: 0.9375rem;
		border: none;
		border-bottom: 1px solid var(--ink-35);
		padding: 0.35rem 0;
	}
	.input:focus { border-bottom-color: var(--ink); }
	.input::placeholder { color: var(--ink-35); }

	.textarea {
		font-size: 0.8125rem;
		line-height: 1.55;
		min-height: 11rem;
		resize: vertical;
		border: 1px solid var(--ink-15);
		padding: 0.75rem;
	}
	.textarea:focus { border-color: var(--ink-60); }
	.textarea::placeholder { color: var(--ink-35); }

	.preview-box {
		margin-top: 1rem;
		border: 1px solid var(--ink-15);
		background: white;
		min-height: 8rem;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}
	.preview-box :global(svg) { max-width: 100%; height: auto; max-height: 300px; }
	.preview-empty {
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--ink-35);
	}

	.meta-row { margin-top: 0.5rem; min-height: 1.25rem; }

	.meta {
		font-family: var(--mono);
		font-size: 0.6875rem;
		color: var(--ink-35);
	}
	.warn { color: #c88515; }

	.error {
		font-family: var(--mono);
		font-size: 0.75rem;
		color: #c53030;
		margin: 0.75rem 0 0.25rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
		justify-content: flex-end;
	}

	.btn {
		font-family: var(--mono);
		font-size: 0.8125rem;
		letter-spacing: 0.01em;
		padding: 0.5rem 0.95rem;
		border-radius: 999px;
		cursor: pointer;
		transition: color 0.15s, background-color 0.15s, border-color 0.15s;
	}
	.btn-ghost {
		color: var(--ink-60);
		background: none;
		border: 1px solid var(--ink-15);
	}
	.btn-ghost:hover { color: var(--ink); border-color: var(--ink-35); }
	.btn-ghost:disabled { color: var(--ink-35); border-color: var(--ink-15); cursor: default; }

	.btn-primary {
		color: #fafaf8;
		background: var(--ink);
		border: 1px solid var(--ink);
	}
	.btn-primary:hover { background: #000; }
	.btn-primary:disabled { opacity: 0.4; cursor: default; }

	.link-display {
		margin-top: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.link-input-display {
		font-size: 0.75rem;
		border: 1px solid var(--ink-15);
		padding: 0.55rem 0.75rem;
		border-radius: 4px;
		cursor: text;
	}

	.link-input-display:focus { border-color: var(--ink-60); }

	.arr { display: inline-block; margin-left: 0.25rem; position: relative; top: -0.05em; }
</style>
