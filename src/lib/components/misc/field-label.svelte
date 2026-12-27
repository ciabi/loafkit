<script lang="ts">
	import { useField } from './field-context.js';
	import type { Snippet } from 'svelte';

	let {
		children,
		htmlFor,
		id,
		class: className = ''
	}: {
		children: Snippet;
		htmlFor?: string;
		id?: string;
		class?: string;
	} = $props();
	const field = useField();
	const uid = $props.id();
	const partId = $derived(id ?? uid);
	$effect(() => field.register?.('label', partId, htmlFor));
</script>

{#if htmlFor ?? field.id}
	<label class="field__label {className}" for={htmlFor ?? field.id} id={partId}>{@render children()}</label>
{:else}
	<span class="field__label {className}" id={partId}>{@render children()}</span>
{/if}

<style>
	.field__label {
		color: var(--loaf-text);
		font-size: var(--loaf-label-font-size);
		font-weight: var(--loaf-label-font-weight);
	}
</style>
