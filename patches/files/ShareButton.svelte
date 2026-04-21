<script lang="ts">
	import { siteData } from '$lib/renderer/stores/site-data.js';

	// Only offer to share types this build actually renders — other users in the
	// chat are running the same build, so sharing an unsupported type would just
	// land them on the "online only" fallback.
	const SUPPORTED = new Set(['message', 'event', 'drop', 'art']);

	let shareStatus = $state<'' | 'shared' | 'error'>('');

	function getShareLabel(data: any): { info: string; summary: string } {
		const author: string | undefined = data.name;
		const tTag = Array.isArray(data.tags)
			? data.tags.find((t: any) => t && t.key === 't')?.value
			: undefined;

		// Messages are unique: data.name is the author, title (if any) lives in
		// the `t` tag, with the first line of description as a fallback.
		if (data.siteType === 'message') {
			const firstLine = (data.description || '').split('\n')[0].trim().slice(0, 60);
			const title = (tTag || firstLine || '').trim();
			if (title) {
				return {
					info: author ? `${author}: "${title}"` : `"${title}"`,
					summary: title
				};
			}
			return {
				info: author ? `a message from ${author}` : 'a nowhere message',
				summary: author ? `message from ${author}` : 'nowhere message'
			};
		}

		const title = (tTag || author || '').trim();
		if (title) return { info: `"${title}"`, summary: title };
		return {
			info: `a nowhere ${data.siteType}`,
			summary: `nowhere ${data.siteType}`
		};
	}

	function hasWebxdc(): boolean {
		return typeof window !== 'undefined' && !!(window as any).webxdc;
	}

	function share() {
		if (!$siteData) return;
		const hash = window.location.hash.replace(/^#/, '');
		if (!hash) return;
		const xdc = (window as any).webxdc;
		if (!xdc || typeof xdc.sendUpdate !== 'function') return;

		const selfName: string = xdc.selfName || 'someone';
		const data = $siteData;
		const { info: subject, summary } = getShareLabel(data);
		const descr = `nowhere · ${data.siteType} · ${summary}`;

		try {
			xdc.sendUpdate(
				{
					payload: { hash, ts: Date.now() },
					info: `${selfName} shared ${subject}`,
					summary,
					document: 'Nowhere',
					href: `index.html#${hash}`
				},
				descr
			);
			shareStatus = 'shared';
			setTimeout(() => { shareStatus = ''; }, 2200);
		} catch (e) {
			console.error('webxdc sendUpdate failed', e);
			shareStatus = 'error';
			setTimeout(() => { shareStatus = ''; }, 3000);
		}
	}

</script>

{#if $siteData && SUPPORTED.has($siteData.siteType) && hasWebxdc()}
	<div class="xdc-actions" role="group" aria-label="Share actions">
		<button type="button" class="xdc-action" onclick={share}>
			{#if shareStatus === 'shared'}
				✓ shared
			{:else if shareStatus === 'error'}
				share failed
			{:else}
				share in chat
			{/if}
		</button>
	</div>
{/if}

<style>
	/* Neutral gray that reads on both the upstream's light (#FAFAF7) and dark
	   (#1A1A1A) renderer themes without needing a theme-aware container. Kept
	   as plain text with no bubble so it sits in the page like page chrome
	   rather than an overlay widget. */
	.xdc-actions {
		position: fixed;
		bottom: 1rem;
		left: 1rem;
		z-index: 50;
		display: flex;
		align-items: center;
		font-family: ui-monospace, 'SF Mono', 'Cascadia Code', 'Courier New', monospace;
		font-size: 0.75rem;
		letter-spacing: 0.01em;
		color: rgba(128, 128, 128, 0.95);
		pointer-events: none;
	}

	.xdc-action {
		pointer-events: auto;
		background: none;
		border: none;
		padding: 0;
		margin: 0;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		cursor: pointer;
		white-space: nowrap;
		transition: color 0.15s;
	}

	.xdc-action:hover {
		color: rgba(128, 128, 128, 1);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}
</style>
