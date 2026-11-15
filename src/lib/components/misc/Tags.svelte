<script lang="ts">
	import type { Tag } from '../../types/tag.js';

	interface Props {
		tags: Tag[];
		class?: string;
		style?: string;
	}
	let { tags, class: className = '', style }: Props = $props();
</script>

<div class="tags-container {className}" {style}>
	{#each tags as tag (tag)}
		<span
			class="tag"
			style:--tag-background={tag.color ?? 'var(--loaf-surface)'}
			style:--tag-text={tag.textColor}
		>
			{tag.name}
		</span>
	{/each}
</div>

<style>
	.tags-container {
		display: flex;
		flex-wrap: wrap;
		flex-direction: row;
		gap: 0.1875rem;
	}

	.tag {
		display: flex;
		flex-direction: row;
		gap: 0.1875rem;
		align-items: center;
		padding: 0.1875rem 0.5rem;
		border-radius: var(--loaf-radius-md);
		background: var(--tag-background);
		border: var(--loaf-button-stroke) solid 0.0625rem;
		font-size: 0.875rem;
		/* Keep the inherited theme color as a fallback for older browsers. */
		color: var(--loaf-text);
		color: var(--tag-text, var(--loaf-text));
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.tag {
			color: var(--tag-text, oklch(from var(--tag-background) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
