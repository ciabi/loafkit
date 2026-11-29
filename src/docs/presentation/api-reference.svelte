<script lang="ts">
	import Card from '$lib/components/misc/Card.svelte';
	import Tags from '$lib/components/misc/Tags.svelte';

	let { id, title, entries }: {
		id: string;
		title: string;
		entries: { name: string; type: string; default: string; required?: boolean; bindable?: boolean; description: string }[];
	} = $props();
</script>

<section class="api-reference" aria-labelledby={id}>
	<h3 {id}>{title}</h3>
	<Card variant="bordered" padded={false}>
		<dl class="api-reference__list">
			{#each entries as entry}
				<div class="api-reference__entry" id={`${id}-${entry.name.replace(/[^a-zA-Z0-9-]/g, '-')}`}>
					<dt><a href={`#${id}-${entry.name.replace(/[^a-zA-Z0-9-]/g, '-')}`}><strong><code>{entry.name}</code></strong></a></dt>
					<dd>
						{#if entry.default !== '—' && entry.default !== 'undefined'}
							<div class="loaf-subtext api-reference__default">Default: <code>{entry.default}</code></div>
						{/if}
						<div class="api-reference__metadata">
							<Tags tags={[
								{ name: entry.required ? 'required' : 'optional', color: entry.required ? 'var(--loaf-accent);' : 'var(--loaf-surface);' },
								{ name: entry.type },
								...(entry.bindable ? [{ name: 'bindable' }] : [])
							]} />
						</div>
						<p>{entry.description}</p>
					</dd>
				</div>
			{/each}
		</dl>
	</Card>
</section>

<style>
	.api-reference { min-width: 0; margin-block: 1.5rem; }
	.api-reference h3 { scroll-margin-top: 6rem; }
	.api-reference__list { margin: 0; }
	.api-reference__entry { padding: 1rem; scroll-margin-top: 6rem; }
	.api-reference__entry + .api-reference__entry { border-top: 1px solid color-mix(in srgb, var(--loaf-text) 16%, transparent); }
	.api-reference__entry dt, .api-reference__entry dd { margin: 0; }
	.api-reference__entry dt a { color: inherit; text-decoration: none; }
	.api-reference__entry dt a:hover { text-decoration: underline; }
	.api-reference__entry code { white-space: normal; overflow-wrap: anywhere; }
	.api-reference__default { font-size: 0.875rem; margin-top: 0.25rem; }
	.api-reference__metadata { margin-top: 0.5rem; font-size: 0.875rem; overflow-wrap: anywhere; }
	.api-reference__metadata :global(.tags-container),
	.api-reference__metadata :global(.tag) { min-width: 0; max-width: 100%; }
	.api-reference__metadata :global(.tag) { box-sizing: border-box; white-space: normal; overflow-wrap: anywhere; }
	.api-reference__entry p { margin: 0.5rem 0 0; }
</style>
