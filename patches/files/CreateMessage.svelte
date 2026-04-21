<script lang="ts">
	import { encodeMessage, CURRENT_VERSION } from '@nowhere/codec';
	import type { MessageData, Tag } from '@nowhere/codec';

	let { onclose }: { onclose: () => void } = $props();

	const SAVED_NAME_KEY = 'xdc.authorName';

	function initialName(): string {
		try {
			const s = localStorage.getItem(SAVED_NAME_KEY);
			if (s) return s;
		} catch { /* localStorage may be unavailable */ }
		const xdc = (window as any).webxdc;
		return (xdc?.selfName as string) || '';
	}

	let authorName = $state(initialName());
	let title = $state('');
	let body = $state('');
	let status = $state<'' | 'sent' | 'error'>('');
	let errMsg = $state('');
	let linkShown = $state(false);

	const fragmentResult = $derived.by(() => {
		if (!authorName.trim() || !body.trim()) return null;
		try {
			const tags: Tag[] = [];
			if (title.trim()) tags.push({ key: 't', value: title.trim() });
			const data: MessageData = {
				version: CURRENT_VERSION,
				siteType: 'message',
				name: authorName.trim(),
				description: body,
				tags
			};
			return encodeMessage(data);
		} catch {
			return null;
		}
	});

	const hasWebxdc = $derived(
		typeof window !== 'undefined' && !!(window as any).webxdc
	);

	function persistName() {
		try { localStorage.setItem(SAVED_NAME_KEY, authorName.trim()); } catch { /* noop */ }
	}

	function validate(): boolean {
		errMsg = '';
		if (!authorName.trim()) { errMsg = 'author name required'; return false; }
		if (!body.trim()) { errMsg = 'message body required'; return false; }
		if (!fragmentResult) { errMsg = 'could not encode'; return false; }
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
		const selfName = authorName.trim();
		const tTag = title.trim();
		const subject = tTag ? `"${tTag}"` : 'a message';
		try {
			xdc.sendUpdate(
				{
					payload: { hash: fragment, ts: Date.now() },
					info: `${selfName} shared ${subject}`,
					summary: tTag || `message from ${selfName}`,
					document: 'Nowhere',
					href: `index.html#${fragment}`
				},
				`nowhere · message · ${tTag || selfName}`
			);
			persistName();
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
		persistName();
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
		persistName();
		window.location.hash = fragmentResult!.fragment;
	}
</script>

<main class="create-shell">
	<button class="nav-back" onclick={onclose}><span class="arr-left">←</span> cancel</button>

	<div class="create-form">
		<h1 class="form-title">new message</h1>

		<label class="field">
			<span class="label">your name</span>
			<input class="input" type="text" bind:value={authorName} maxlength="60" placeholder="required" />
		</label>

		<label class="field">
			<span class="label">title <span class="muted">(optional)</span></span>
			<input class="input" type="text" bind:value={title} maxlength="80" placeholder="e.g. Weekly update" />
		</label>

		<label class="field">
			<span class="label">message</span>
			<textarea
				class="textarea"
				bind:value={body}
				rows="10"
				placeholder="write your message — supports markdown"
			></textarea>
		</label>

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
			<button class="btn btn-ghost" onclick={preview} disabled={!fragmentResult}>preview</button>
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

	.create-form {
		max-width: 520px;
		margin: 0 auto;
	}

	.form-title {
		font-family: var(--serif);
		font-size: clamp(1.5rem, 4vw, 2rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		margin: 0 0 1.75rem;
		color: var(--ink);
	}

	.field {
		display: block;
		margin-bottom: 1.25rem;
	}

	.label {
		display: block;
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--ink-60);
		margin-bottom: 0.4rem;
		letter-spacing: 0.02em;
	}

	.muted { color: var(--ink-35); }

	.input,
	.textarea {
		width: 100%;
		font-family: var(--mono);
		font-size: 0.9375rem;
		color: var(--ink);
		background: none;
		border: none;
		border-bottom: 1px solid var(--ink-35);
		outline: none;
		padding: 0.35rem 0;
		letter-spacing: 0.01em;
		transition: border-color 0.15s;
		box-sizing: border-box;
	}

	.textarea {
		resize: vertical;
		line-height: 1.55;
		min-height: 9rem;
		border: 1px solid var(--ink-15);
		padding: 0.75rem;
		font-family: var(--serif);
		font-size: 1rem;
	}

	.input:focus { border-bottom-color: var(--ink); }
	.textarea:focus { border-color: var(--ink-60); }
	.input::placeholder,
	.textarea::placeholder { color: var(--ink-35); }

	.meta-row {
		margin-top: 0.25rem;
		min-height: 1.25rem;
	}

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
