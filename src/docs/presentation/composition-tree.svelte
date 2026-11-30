<script module lang="ts">
	export type Piece = { name: string; optional?: boolean; children?: Piece[] };
</script>

<script lang="ts">
	import Card from '$lib/components/misc/Card.svelte';

	let { label = 'public composition', pieces }: { label?: string; pieces: Piece[] } = $props();
</script>

{#snippet branches(items: Piece[])}
	<ul class="composition-tree__branches">
		{#each items as piece (piece)}
			<li>{piece.name}{#if piece.optional} <span class="loaf-subtext">(optional)</span>{/if}
				{#if piece.children?.length}{@render branches(piece.children)}{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<Card variant="bordered">
	<div class="composition-tree" role="group" aria-label={label}>{@render branches(pieces)}</div>
</Card>

<style>
	.composition-tree { min-width: 0; overflow-wrap: anywhere; }
	.composition-tree__branches { list-style: none; margin: 0; padding: 0; }
	.composition-tree__branches .composition-tree__branches { margin-left: 0.5rem; padding-left: 1rem; border-left: 1px solid color-mix(in srgb, var(--loaf-text) 20%, transparent); }
	.composition-tree__branches li { margin-block: 0.5rem; }
	.composition-tree .loaf-subtext { margin-inline-start: 0.35rem; }
	.composition-tree code { white-space: normal; overflow-wrap: anywhere; }
</style>
