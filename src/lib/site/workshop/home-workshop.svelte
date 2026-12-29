<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Card from '../../components/misc/Card.svelte';
	import Switcher from '../../components/inputs-and-buttons/Switcher.svelte';
	import { flavorDefinitions } from '../../state/flavor-registry';
	import { flavor } from '../../state/flavors';
	import { examplePages } from '../examples/example-pages';
	import ExampleSource from '../examples/example-source.svelte';
	let example = $state('music');
	const flavorName = $derived($flavor);
	let frame: HTMLIFrameElement;
	let loadPreview = $state(false);
	let ready = $state(false);
	let previewVisible = $state(false);
	let height = $state(850);
	const draft = $derived($flavorDefinitions.find((item) => item.name === flavorName));
	function notify() {
		frame?.contentWindow?.postMessage({ type: 'loafkit-preview-parent-ready' }, location.origin);
	}
	onMount(() => {
		const receive = (event: MessageEvent) => {
			if (event.origin !== location.origin || event.source !== frame?.contentWindow) return;
			if (event.data?.type === 'loafkit-preview-ready') ready = true;
			if (event.data?.type === 'loafkit-preview-rendered') previewVisible = true;
		};
		window.addEventListener('message', receive);
		// Avoid starting a second SvelteKit app while the hero is hydrating.
		const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				loadPreview = true;
				observer?.disconnect();
			},
			{ root: frame.closest('#loaf'), rootMargin: '500px 0px' }
		);
		if (observer) observer.observe(frame);
		else loadPreview = true;
		return () => {
			observer?.disconnect();
			window.removeEventListener('message', receive);
		};
	});
	$effect(() => {
		if (ready && draft)
			frame?.contentWindow?.postMessage(
				JSON.parse(
					JSON.stringify({ type: 'loafkit-preview', preview: example, draft, embedded: true })
				),
				location.origin
			);
	});
</script>

<section class="home-workshop" aria-labelledby="home-workshop-title">
	<div class="home-workshop__intro">
		<div>
			<h2 id="home-workshop-title">loafkit in action</h2>
			<p><b>[tip]</b> try changing your Flavor in the top right corner 👀</p>
		</div>
	</div>
	<Card variant="elevated" padded={false}>
		<div class="home-workshop__chrome">
			<Switcher aria-label="homepage examples"
				>{#each examplePages as item (item.id)}<button
						class:loaf-active={example === item.id}
						aria-pressed={example === item.id}
						onclick={() => {
							example = item.id;
							loadPreview = true;
						}}>{item.name}</button
					>{/each}</Switcher
			>
			<div class="home-workshop__actions">
				{#if draft}<ExampleSource {example} {draft} />{/if}<a
					class="loaf-button"
					href={resolve(`/workshop?example=${example}&flavor=${encodeURIComponent(flavorName)}`)}
					>customize in workshop</a
				>
			</div>
		</div>
		<iframe
			class="home-workshop__frame"
			title={`${examplePages.find((item) => item.id === example)?.name} interactive example`}
			src={loadPreview ? '/workshop/preview/' : undefined}
			bind:this={frame}
			onload={notify}
			style:visibility={previewVisible ? undefined : 'hidden'}
			style:height={`${height}px`}
		></iframe>
	</Card>
	<noscript
		><p>
			turn on JavaScript to try the interactive examples.
		</p></noscript
	>
</section>

<style>
	.home-workshop {
		min-width: 0;
		margin: 0 auto;
		max-width: 100rem;
		padding: clamp(1rem, 3vw, 3rem);
	}
	.home-workshop__intro {
		display: flex;
		justify-content: space-between;
		gap: 1.5rem;
		align-items: center;
		margin-bottom: 1.5rem;
	}
	.home-workshop h2 {
		font-size: clamp(2rem, 4vw, 3.5rem);
		line-height: 1.1;
		padding: 0;
		margin: 0 0 0.5rem;
	}
	.home-workshop p {
		margin: 0;
	}
	.home-workshop__chrome {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1rem;
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-lg) var(--loaf-radius-lg) 0 0;
	}
	.home-workshop__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.home-workshop__actions :global(.loaf-button),
	summary {
		font-size: 0.85rem;
		padding: 0.65rem;
	}
	.home-workshop__frame {
		width: 100%;
		border: 0;
		display: block;
		background: var(--loaf-surface);
		border-radius: 0 0 var(--loaf-radius-lg) var(--loaf-radius-lg);
	}
	details {
		position: relative;
	}
	details[open] > button {
		position: absolute;
		right: 0;
		top: 100%;
		z-index: 2;
		white-space: nowrap;
	}
	@media (max-width: 650px) {
		.home-workshop__intro {
			align-items: start;
			flex-direction: column;
		}
		.home-workshop__chrome {
			padding: 0.7rem;
		}
		.home-workshop__chrome :global(.switcher) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			width: 100%;
		}
		.home-workshop__chrome :global(.switcher-parent) {
			width: 100%;
		}
		.home-workshop__chrome :global(.switcher button) {
			font-size: 0.8rem;
			padding: 0.6rem;
		}
	}
</style>
