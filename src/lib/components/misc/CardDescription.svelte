<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { children, class: className, ...rest }: SvelteHTMLElements['div'] = $props();
</script>

<div {...rest} class={['loaf-card__description', className]}>
	{@render children?.()}
</div>

<style>
	:where(.loaf-card__description) {
		font-size: var(--loaf-font-size-sm);
	}
</style>
