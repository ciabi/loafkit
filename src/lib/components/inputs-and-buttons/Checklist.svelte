<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLFieldsetAttributes } from 'svelte/elements';
	import CheckmarkIcon from '@iconify-svelte/hugeicons/tick-02';

	export interface ChecklistItem {
		id: string;
		label: string;
		description?: string;
		disabled?: boolean;
		required?: boolean;
		content?: Snippet;
	}
	interface Props extends Omit<HTMLFieldsetAttributes, 'children'> {
		items: ChecklistItem[];
		value?: string[];
		name?: string;
		legend: string;
		summary?: boolean;
		onValueChange?: (value: string[]) => void;
		style?: string;
	}
	let {
		items,
		value = $bindable([]),
		name,
		legend,
		summary = false,
		onValueChange,
		class: className = '',
		style,
		...rest
	}: Props = $props();
	const completed = $derived(items.filter((item) => value.includes(item.id)).length);
	function change(id: string, checked: boolean) {
		value = checked
			? [...value.filter((entry) => entry !== id), id]
			: value.filter((entry) => entry !== id);
		onValueChange?.(value);
	}
</script>

<fieldset {...rest} class="checklist {className}" {style}>
	<legend>{legend}</legend>
	{#if summary}<span class="loaf-subtext checklist__summary" role="status">
			{completed} / {items.length}
	</span>{/if}
	<div class="checklist__items">
		{#each items as item (item.id)}
			<label
				class="checklist__item"
				class:checklist__item--checked={value.includes(item.id)}
				class:checklist__item--disabled={rest.disabled || item.disabled}
			>
				<input
					type="checkbox"
					{name}
					value={item.id}
					checked={value.includes(item.id)}
					disabled={item.disabled}
					required={item.required}
					onchange={(event) => change(item.id, event.currentTarget.checked)}
				/>
				<span class="checklist__check" aria-hidden="true"
					>{#if value.includes(item.id)}<CheckmarkIcon width="16" height="16" style=""/>{/if}</span
				>
				<span class="checklist__content"
					><strong>{item.label}</strong>
					{#if item.description}<p class="checklist__description loaf-subtext">{item.description}</p>{/if}
					{#if item.content}{@render item.content()}{/if}
				</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	.checklist {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		font-weight: 700;
	}
	.checklist__summary {
		margin: 0 0 0.5rem;
	}
	.checklist__items {
		display: grid;
		gap: 0.5rem;
	}
	.checklist__item {
		position: relative;
		display: flex;
		align-items: center;
		padding: 0.25rem 0.50rem;
		gap: 0.75rem;
		border-radius: var(--loaf-radius-lg);
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.checklist__item input {
				cursor: pointer;

		position: absolute;
		opacity: 0;
		width: 1.5rem;
		height: 1.5rem;
		margin: 0;
	}
	.checklist__check {
		width: 1.5rem;
		height: 1.5rem;
		display: grid;
		place-items: center;
		border: 2px solid var(--loaf-border-color);
		border-radius: 50%;
		flex-shrink: 0;
	}
	.checklist__item--checked .checklist__check {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));
		border-color: var(--loaf-accent);
	}
	.checklist__item:has(input:focus-visible) {
		outline: 2px solid var(--loaf-accent);
		outline-offset: 3px;
	}
	.checklist__item--disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.checklist__content {
		min-width: 0;
		flex: 1;
	}
	
	.checklist__description {
		margin: 0;
	}
	.checklist__state {
		font-size: 0.8rem;
		flex-shrink: 0;
	}

	@media (pointer: coarse) {
		.checklist__item {
			min-height: 2.75rem;
		}
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.checklist__item--checked .checklist__check {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
