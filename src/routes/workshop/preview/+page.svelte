<script lang="ts">
	import { onMount, tick } from 'svelte';
	import ExampleView from '$lib/site/examples/example-view.svelte';
	import FlavorPicker from '$lib/components/nav/FlavorPicker.svelte';
	import { resolveExample } from '$lib/site/examples/example-pages';
	import type { FlavorDefinition } from '$lib/types/flavor-definition';

	let preview = $state('music');
	let applied: string[] = [];
	let draft = $state<FlavorDefinition | null>(null);
	const draftChoices = $derived(draft ? [draft] : []);
	let content: HTMLElement;
	let embedded = $state(false);
	let framed = $state(false);
	let revision = $state(0);
	onMount(() => {
		function targetExternalLink(event: MouseEvent) {
			if (
				event.defaultPrevented ||
				event.button !== 0 ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey
			)
				return;
			const link = event
				.composedPath()
				.find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement);
			if (
				!link ||
				!link.hasAttribute('href') ||
				link.hasAttribute('target') ||
				link.hasAttribute('download')
			)
				return;
			const url = new URL(link.href);
			if (!['http:', 'https:'].includes(url.protocol) || url.origin === location.origin) return;
			// Let the browser perform the navigation, then restore the authored target.
			link.target = '_top';
			setTimeout(() => {
				if (link.getAttribute('target') === '_top') link.removeAttribute('target');
			}, 0);
		}
		window.addEventListener('click', targetExternalLink);
		framed = parent !== window;
		const requested = new URL(location.href).searchParams.get('example');
		if (requested) preview = resolveExample(requested);
		async function receive(event: MessageEvent) {
			if (event.origin !== location.origin || event.source !== parent) return;
			if (event.data?.type === 'loafkit-preview-parent-ready') {
				parent.postMessage({ type: 'loafkit-preview-ready' }, location.origin);
				return;
			}
			if (event.data?.type === 'loafkit-preview-reset') {
				revision++;
				return;
			}
			if (event.data?.type !== 'loafkit-preview') return;
			const incomingDraft = event.data.draft as FlavorDefinition;
			if (!incomingDraft || typeof incomingDraft.name !== 'string' || !incomingDraft.cssVariables)
				return;
			const firstDraft = draft === null;
			draft = incomingDraft;
			embedded = event.data.embedded === true;
			const root = document.documentElement;
			for (const key of applied) root.style.removeProperty(key);
			const variables: Record<string, string> = {
				'--loaf-nav-bg-hover': 'var(--loaf-hover-overlay)',
				...incomingDraft.cssVariables
			};
			applied = Object.keys(variables).filter((key) => key.startsWith('--loaf-'));
			for (const key of applied) root.style.setProperty(key, variables[key]);
			root.setAttribute('data-flavor-type', incomingDraft.isDark ? 'dark' : 'light');
			if (event.data.preview !== undefined) preview = resolveExample(event.data.preview);
			if (firstDraft) {
				// The ready message only means we can receive the draft, not that it is visible yet.
				await tick();
				parent.postMessage(
					{ type: 'loafkit-preview-rendered', height: content.scrollHeight },
					location.origin
				);
			}
		}
		window.addEventListener('message', receive);
		const observer = new ResizeObserver(() =>
			parent.postMessage(
				{ type: 'loafkit-preview-height', height: content.scrollHeight },
				location.origin
			)
		);
		observer.observe(content);
		parent.postMessage({ type: 'loafkit-preview-ready' }, location.origin);
		return () => {
			window.removeEventListener('click', targetExternalLink);
			observer.disconnect();
			window.removeEventListener('message', receive);
		};
	});
</script>

<svelte:head
	><title>loafkit live preview</title><meta name="robots" content="noindex" /></svelte:head
>

<main
	class="preview"
	bind:this={content}
	class:preview--music={preview === 'music'}
	class:preview--downloader={preview === 'downloader'}
	class:preview--embedded={embedded}
	class:preview--conversation={preview === 'conversation'}
	class:preview--media={preview === 'media'}
>
	{#if preview !== 'music' && !embedded}<FlavorPicker
			title="how your flavor looks in the flavor picker:"
			description=""
			flavors={draftChoices}
			selected={draft?.name}
			onSelect={() => {}}
		/>{/if}


	{#key `${preview}-${revision}`}<ExampleView example={preview} usePreviewFlavor={framed} />{/key}
</main>

<style>
	:global(body) {
		overflow: auto;
		background: var(--loaf-surface);
		color: var(--loaf-text);
	}
	.preview {
		padding: clamp(1rem, 2vw, 1.5rem);
		max-width: 70rem;
		margin: auto;
		min-height: 0;
		background: var(--loaf-surface);
	}
	.preview--media {
		padding: 0;
		max-width: 100%;
	}
	.preview--music,
	.preview--downloader,
	.preview--embedded {
		max-width: 100%;
		padding: 0;
	}
	.preview--downloader {
		display: flex;
		flex-direction: column;
		height: 100dvh;
	}

	.preview--downloader > :global(.media-downloader) {
		flex: 1;
	}

	.preview--embedded:not(.preview--music):not(.preview--downloader) {
		padding: clamp(1rem, 2vw, 1.5rem);
	}
	.preview__notice {
		font-size: 0.8rem;
		margin: 0 0 1rem;
		line-height: 1.4;
	}
	.preview--conversation :global(.conversation) {
		height: calc(100dvh - 7rem);
		min-height: 24rem;
	}
</style>
