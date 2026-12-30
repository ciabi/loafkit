<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { children, class: className, ...rest }: SvelteHTMLElements['div'] = $props();
</script>

<div {...rest} class={['loaf-card__header', className]}>
	{@render children?.()}
</div>

<style>
	:where(.loaf-card__header) {
		display: grid;
		gap: var(--loaf-spacing-xs);
	}

	:where(.loaf-card__header:not(:last-child)) {
		margin-block-end: var(--loaf-spacing-sm);
	}
</style>
