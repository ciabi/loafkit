<script lang="ts">
	import type { Snippet } from 'svelte';
	import FieldLabel from './field-label.svelte';
	import FieldDescription from './field-description.svelte';
	import { provideField } from './field-context.js';

	let { children, id, label, description, error, required, class: className = '', style }: {
		children: Snippet;
		id?: string;
		label?: string;
		description?: string;
		error?: string;
		required?: boolean;
		class?: string;
		style?: string;
	} = $props();
	const uid = $props.id();
	let composed = $state<{ label?: string; hint?: string; htmlFor?: string }>({});
	const controlId = $derived(id ?? composed.htmlFor ?? uid);
	provideField({
		register(part, partId, htmlFor) {
			composed[part] = partId;
			if (part === 'label') composed.htmlFor = htmlFor;
			return () => {
				delete composed[part];
				if (part === 'label') delete composed.htmlFor;
			};
		},
		get id() { return controlId; },
		get labelId() { return label ? uid + '-label' : composed.label; },
		get description() {
			return [description ? uid + '-hint' : composed.hint, error && uid + '-error'].filter(Boolean).join(' ') || undefined;
		},
		get invalid() { return error ? true : undefined; },
		get required() { return required; }
	});
</script>

<div class="field {className}" {style}>
	{#if label}<FieldLabel htmlFor={controlId} id={uid + '-label'}>{label}{required ? ' *' : ''}</FieldLabel>{/if}
	{#if description}<FieldDescription id={uid + '-hint'}>{description}</FieldDescription>{/if}
	{@render children()}
	{#if error}<p class="field__error" id={uid + '-error'}>{error}</p>{/if}
</div>

<style>
	.field__error {
		color: var(--loaf-error);
		margin: 0;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.field :global(.field__error) {
		margin: 0;
		font-size: 0.9rem;
		color: var(--loaf-error);
	}
</style>
