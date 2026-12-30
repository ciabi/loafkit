<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { children, class: className, ...rest }: SvelteHTMLElements['div'] = $props();
</script>

<div {...rest} class={['loaf-card__footer', className]}>
	{@render children?.()}
</div>

<style>
	:where(.loaf-card__footer) {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--loaf-gap-inline);
	}

	:where(.loaf-card__footer:not(:first-child)) {
		margin-block-start: var(--loaf-spacing-sm);
	}
</style>
