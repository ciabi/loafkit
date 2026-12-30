<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	const field = useField();
	import type { Snippet } from 'svelte';
	import type { HTMLFieldsetAttributes } from 'svelte/elements';
	import CheckmarkIcon from '../icons/tick-02.svelte';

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
		readonly?: boolean;
		required?: boolean;
		onChange?: (value: string[]) => void;
		onValueChange?: (value: string[]) => void;
		style?: string;
	}
	let {
		items,
		value = $bindable([]),
		name,
		legend,
		summary = false, readonly = false, required = field.required, onChange,
		onValueChange,
		class: className = '',
		style,
		...rest
	}: Props = $props();
	const initial = untrack(() => [...value]);
	const completed = $derived(items.filter((item) => value.includes(item.id)).length);
	function change(id: string, checked: boolean) {
		if (readonly || rest.disabled || !items.some(item => item.id === id && !item.disabled) || checked === value.includes(id)) return;
		value = checked
			? [...value.filter((entry) => entry !== id), id]
			: value.filter((entry) => entry !== id);
		(onChange ?? onValueChange)?.(value);
	}
</script>

<fieldset id={field.id} aria-describedby={field.description} aria-invalid={field.invalid}
	aria-labelledby={rest['aria-label'] ? undefined : field.labelId}
	use:resetWithForm={() => value = [...initial]} {...rest} class="checklist {className}" {style}>
	<legend>{legend}</legend>
	{#if summary}<span class="loaf-subtext checklist__summary" role="status">
			{completed} / {items.length}
	</span>{/if}
	<div class="checklist__items">
		{#each items as item (item.id)}
			<label
				class="checklist__item"
				class:checklist__item--checked={value.includes(item.id)}
				class:loaf-disabled={rest.disabled || item.disabled}
			>
				<input
					type="checkbox"
					{name}
					value={item.id}
					checked={value.includes(item.id)}
					defaultChecked={initial.includes(item.id)}
					disabled={item.disabled}
					onclick={(event) => { if (readonly) event.preventDefault(); }}
					aria-readonly={readonly || undefined}
					required={!readonly && (item.required || (required && !items.some(entry => !entry.disabled && value.includes(entry.id)) && item === items.find(entry => !entry.disabled)))}
					onchange={(event) => change(item.id, event.currentTarget.checked)}
				/>
				<span class="checklist__check" aria-hidden="true">
					<CheckmarkIcon width="16" height="16" style="" />
				</span>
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
		font-weight: var(--loaf-font-weight-bold);
	}
	.checklist__summary {
		margin: 0 0 var(--loaf-gap-inline);
	}
	.checklist__items {
		display: grid;
		gap: var(--loaf-gap-inline);
	}
	.checklist__item {
		position: relative;
		display: flex;
		align-items: center;
		padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-sm);
		gap: var(--loaf-gap-stack);
		border-radius: var(--loaf-radius-lg);
		cursor: pointer;
		overflow-wrap: anywhere;
		background-color: transparent;
		transition:
			background-color var(--loaf-duration-hover) var(--loaf-ease-out),
			transform var(--loaf-duration-press) var(--loaf-ease-out);
	}
	@media (hover: hover) {
		.checklist__item:hover:not(.loaf-disabled) {
			background-color: var(--loaf-hover-overlay);
		}
	}
	.checklist__item:active:not(.loaf-disabled) {
		transform: scale(0.99);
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
		border: var(--loaf-border-width-strong) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-circle);
		background-color: transparent;
		flex-shrink: 0;
		transition:
			background-color var(--loaf-duration-hover) var(--loaf-ease-out),
			border-color var(--loaf-duration-hover) var(--loaf-ease-out),
			transform var(--loaf-duration-press) var(--loaf-ease-out);
	}
	.checklist__check :global(svg) {
		width: var(--loaf-icon-size-sm);
		height: var(--loaf-icon-size-sm);
		opacity: 0;
		transform: scale(0.7);
		transition:
			opacity var(--loaf-duration-hover) var(--loaf-ease-out),
			transform var(--loaf-duration-hover) var(--loaf-ease-out);
	}
	.checklist__item--checked .checklist__check {
		background-color: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));
		border-color: var(--loaf-accent);
		transform: scale(1.04);
	}
	.checklist__item--checked .checklist__check :global(svg) {
		opacity: 1;
		transform: scale(1);
		transition:
			opacity var(--loaf-duration-hover) var(--loaf-ease-out),
			transform var(--loaf-duration-enter) var(--loaf-ease-fluid);
	}
	.checklist__item:has(input:focus-visible) {
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: var(--loaf-focus-offset);
	}
	/* The scoped cursor:pointer on .checklist__item would otherwise win over the global class. */
	.checklist__item.loaf-disabled {
		cursor: not-allowed;
	}
	.checklist__content {
		min-width: 0;
		flex: 1;
	}
	.checklist__description {
		margin-top: -0.125rem;

	}
	.checklist__state {
		font-size: var(--loaf-caption-font-size);
		flex-shrink: 0;
	}

	@media (pointer: coarse) {
		.checklist__item {
			min-block-size: var(--loaf-touch-target);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.checklist__item,
		.checklist__check,
		.checklist__check :global(svg) {
			transition: none !important;
			transform: none !important;
		}
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.checklist__item--checked .checklist__check {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
