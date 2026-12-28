<script lang="ts">
	import DialogContainer from '../../components/dialog/DialogContainer.svelte';
	import Codeblock from '../../components/misc/Codeblock.svelte';
	import type { FlavorDefinition } from '../../types/flavor-definition';

	let { example, draft }: { example: string; draft: FlavorDefinition } = $props();
	let open = $state(false);
	const id = $props.id();
	async function loadSource(id: string) {
		if (id === 'tasks') return { code: (await import('./plan-an-event.svelte?raw')).default };
		if (id === 'downloader') return { code: (await import('./media-downloader.svelte?raw')).default };
		if (id === 'media') return { code: (await import('./animemanga.svelte?raw')).default };
		const [music, config] = await Promise.all([
			import('./music-library.svelte?raw'),
			import('./music-sources.ts?raw')
		]);
		return { code: music.default, config: config.default };
	}
	const source = $derived(open ? loadSource(example) : null);
</script>

<button class="loaf-button" onclick={() => (open = true)}>view code</button>
{#if open}
	<DialogContainer {id} aria-label={`${example} source in ${draft.name}`} bind:open>
		<div class="dialog-body source">
			<div class="source__heading">
				<h2>{example} / {draft.name}</h2>
				<button class="loaf-button" onclick={() => (open = false)}>close source</button>
			</div>
			<div class="source__content">
				<p>
					the site's composition source, including its local artwork and imports. use the workshop
					to generate flavor setup for your app.
				</p>
				{#await source}
					<p role="status">loading source…</p>
				{:then file}
					{#if file && 'config' in file}
						<Codeblock title="music-sources.ts" language="typescript" code={file.config} />
					{/if}
					{#if file}<Codeblock title={`${example}.svelte`} language="svelte" code={file.code} />{/if}
				{:catch}
					<p role="alert">couldn't load the source. close and reopen to retry.</p>
				{/await}
				<Codeblock
					title="selected preview flavor"
					language="json"
					code={JSON.stringify(draft, null, '\t')}
				/>
			</div>
		</div>
	</DialogContainer>
{/if}

<style>
	.source {
		padding: 1.25rem;
		width: min(72rem, 90vw);
		max-height: 90dvh;
		align-items: stretch !important;
	}
	.source__content {
		overflow: auto;
		min-height: 0;
	}
	.source__heading {
		flex-shrink: 0;
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: center;
	}
	.source h2 {
		font-size: 1.5rem;
		padding: 0;
	}
	.source p {
		max-width: 65ch;
	}
</style>
