<script lang="ts">
	import LinkIcon from '../icons/external-link.svelte';

	let { href, displayUrl, label, imageSrc, class: className = '', style }: { href: string; displayUrl: string; label: string; imageSrc?: string; class?: string; style?: string } = $props();
	let imageCandidates = $state<string[]>([]);
	let imageIndex = $state(0);

	$effect(() => {
		if (imageSrc) {
			imageCandidates = [imageSrc];
			imageIndex = 0;
			return;
		}

		imageCandidates = [];
		imageIndex = 0;
		const controller = new AbortController();
		let active = true;
		const destination = new URL(href, window.location.href);

		if (destination.protocol !== 'http:' && destination.protocol !== 'https:') return;

		const timeout = window.setTimeout(() => controller.abort(), 4000);
		void (async () => {
			let candidates: string[] = [];
			try {
				const response = await fetch(destination.href, { signal: controller.signal });
				if (!response.ok) throw new Error('Metadata request failed');
				if (!response.body) throw new Error('Metadata response has no body');
				const reader = response.body.getReader();
				const decoder = new TextDecoder();
				let html = '';
				while (html.length < 1_000_000) {
					const { done, value } = await reader.read();
					if (done) break;
					html += decoder.decode(value, { stream: true });
				}
				if (html.length >= 1_000_000) await reader.cancel();
				html += decoder.decode();
				if (!active) return;
				const document = new DOMParser().parseFromString(html, 'text/html');
				const base = new URL(response.url || destination.href);
				const resolveImage = (value: string | null) => {
					if (!value) return null;
					try {
						const resolved = new URL(value, document.querySelector('base[href]') ? new URL(document.querySelector('base[href]')!.getAttribute('href')!, base) : base);
						return resolved.protocol === 'http:' || resolved.protocol === 'https:' ? resolved.href : null;
					} catch { return null; }
				};
				const metaImage = resolveImage(document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? null)
					?? resolveImage(document.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ?? null);
				const icons = [...document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]')]
					.map((link) => resolveImage(link.getAttribute('href')))
					.filter((value): value is string => Boolean(value));
				candidates = [...new Set([metaImage, ...icons, new URL('/favicon.ico', base.origin).href].filter((value): value is string => Boolean(value)))];
			} catch {
				candidates = [new URL('/favicon.ico', destination.origin).href];
			}
			if (active) {
				imageCandidates = candidates;
				imageIndex = 0;
			}
		})();

		return () => {
			active = false;
			controller.abort();
			window.clearTimeout(timeout);
		};
	});

	function nextImage() {
		imageIndex += 1;
	}
</script>

<a class="url-button loaf-button {className}" {style} target="_blank" {href} aria-label={label}>
	{#if imageCandidates[imageIndex]}
		<img src={imageCandidates[imageIndex]} alt={label} class="url-icon loaf-icon" onerror={nextImage} />
	{/if}
	<div class="url-text">
		<div class="url-name">{label}</div>
		<span class="url-short loaf-subtext"
			><LinkIcon
				aria-hidden="true"
				class="loaf-icon"
			/>{displayUrl}</span
		>
	</div>
</a>

<style>
	.url-text {
		line-height: var(--loaf-line-height-readable, var(--loaf-readable-line-height));
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-decoration: none;
		color: var(--loaf-text);
		position: relative;
		text-decoration: none;
	}

	.url-name {
		display: flex;
		text-decoration: none;
		font-weight: var(--loaf-font-weight-semibold);
		font-size: var(--loaf-font-size-sm);
	}

	.url-short {
		display: flex;
		flex-direction: row;
		align-items: center;
		font-size: var(--loaf-font-size-sm);
		gap: var(--loaf-spacing-xs);
		text-decoration: underline;
	}

	.url-short :global(svg) {
		width: var(--loaf-icon-size-sm);
		height: var(--loaf-icon-size-sm);
		flex: 0 0 var(--loaf-icon-size-sm);
	}

	.url-icon {
		width: 3rem;
		height: 3rem;
		border-radius: var(--loaf-radius-md);
	}

	.url-button {
		align-self: flex-start !important;
		padding: var(--loaf-control-padding-x-sm);
	}
</style>
