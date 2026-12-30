<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { children, class: className, ...rest }: SvelteHTMLElements['div'] = $props();
</script>

<div {...rest} class={['loaf-card__content', className]}>
	{@render children?.()}
</div>

<style>
	:where(.loaf-card__content) {
		min-inline-size: 0;
	}
</style>
