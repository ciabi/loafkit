<script lang="ts">
	import { onMount } from 'svelte';
	import ExampleView from '$lib/site/example-view.svelte';
	import type { FlavorDefinition } from '$lib/types/flavor-definition';
	let preview = $state('conversation');
	let applied: string[] = [];
	onMount(() => {
		function receive(event: MessageEvent) {
			if (
				event.origin !== location.origin ||
				event.source !== parent ||
				event.data?.type !== 'loafkit-preview'
			)
				return;
			const draft = event.data.draft as FlavorDefinition;
			if (!draft || typeof draft.name !== 'string' || !draft.cssVariables) return;
			const root = document.documentElement;
			for (const key of applied) root.style.removeProperty(key);
			applied = Object.keys(draft.cssVariables).filter((key) => key.startsWith('--loaf-'));
			for (const key of applied) root.style.setProperty(key, draft.cssVariables[key]);
			root.setAttribute('data-flavor-type', draft.isDark ? 'dark' : 'light');
			preview = event.data.preview;
		}
		window.addEventListener('message', receive);
		parent.postMessage({ type: 'loafkit-preview-ready' }, location.origin);
		return () => window.removeEventListener('message', receive);
	});
</script>

<svelte:head
	><title>Loafkit live preview</title><meta name="robots" content="noindex" /></svelte:head
>
<main class="preview">
	<ExampleView example={preview} />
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
		min-height: 100dvh;
		background: var(--loaf-surface);
	}
</style>
