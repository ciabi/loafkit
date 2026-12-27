<script lang="ts">
	import { useField } from './field-context.js';
	import type { Snippet } from 'svelte';

	let {
		children,
		id,
		class: className = ''
	}: {
		children: Snippet;
		id?: string;
		class?: string;
	} = $props();
	const field = useField();
	const uid = $props.id();
	const partId = $derived(id ?? uid);
	$effect(() => field.register?.('hint', partId));
</script>

<p class="field__description {className}" id={partId}>{@render children()}</p>

<style>
	.field__description {
		margin: 0;
		font-size: var(--loaf-description-font-size);
		color: var(--loaf-text-muted, var(--loaf-text));
	}
</style>
