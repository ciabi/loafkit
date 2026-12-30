<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { level = 3, children, class: className, ...rest }: SvelteHTMLElements['h3'] & {
		level?: 1 | 2 | 3 | 4 | 5 | 6;
	} = $props();
</script>

<svelte:element this={`h${level}`} {...rest} class={['loaf-card__title', className]}>
	{@render children?.()}
</svelte:element>

<style>
	:where(.loaf-card__title) {
		margin: 0;
		font-size: var(--loaf-font-size-md);
	}
</style>
