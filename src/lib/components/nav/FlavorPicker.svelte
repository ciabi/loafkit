<script module lang="ts">
	import { writable } from 'svelte/store';
	const globalPickers = writable<string[]>([]);
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	import FormValue from '../misc/FormValue.svelte';
	const field = useField();
	import { onMount, type Component } from 'svelte';
	import Popover from '../misc/Popover.svelte';
	import FlavorPickerButton from './FlavorPickerButton.svelte';
	import { flavorPickerVisible } from '../../state/flavor-picker-visibility.js';
	import type { FlavorDefinition } from '../../types/flavor-definition.js';
	import { flavorDefinitions } from '../../state/flavor-registry.js';
	import { flavor } from '../../state/flavors.js';
	import Input from '../inputs-and-buttons/Input.svelte';
	let {
		title = 'flavors',
		description = 'pick your favorite',
		pickerOnly = false,
		flavors,
		onSelect,
		selected = $bindable(),
		scope = 'global', onChange, name, disabled = false, readonly = false, required = field.required,
		id = field.id, 'aria-label': label, 'aria-labelledby': labelledBy,
		'aria-describedby': describedBy = field.description, 'aria-invalid': invalid = field.invalid,
		ButtonIcon,
		buttonIconSrc,
		class: className = '',
		style
	}: {
		title?: string;
		description?: string;
		pickerOnly?: boolean;
		flavors?: FlavorDefinition[];
		onSelect?: (definition: FlavorDefinition) => void;
		selected?: string;
		scope?: 'global' | 'local';
		onChange?: (name: string) => void;
		name?: string;
		disabled?: boolean;
		readonly?: boolean;
		required?: boolean;
		id?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		'aria-invalid'?: boolean;
		ButtonIcon?: Component;
		buttonIconSrc?: string;
		class?: string;
		style?: string;
	} = $props();
	const instanceId = $props.id();
	const searchId = `${instanceId}-flavor-search`;
	let hydrated = $state(false);
	let preview = $state<string | null>(null);
	let inputMode = $state('keyboard');
	let searchQuery = $state('');
	let availableFlavorDefinitions = $derived(flavors ?? $flavorDefinitions);
	let visibleFlavorDefinitions = $derived(
		availableFlavorDefinitions.filter(
			(def) =>
				def.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				def.description.toLowerCase().includes(searchQuery.toLowerCase())
		)
	);
	const global = $derived(scope === 'global' && !flavors && !onSelect);
	const selectedName = $derived(selected ?? (global ? $flavor : ''));
	const initial = untrack(() => selectedName);
	const initialGlobal = untrack(() => global ? initial : $flavor);
	let previousFlavor: string | undefined = untrack(() => global ? $flavor : undefined);
	$effect(() => {
		if (global && (previousFlavor !== $flavor || selected === undefined)) selected = $flavor;
		previousFlavor = global ? $flavor : undefined;
	});
	const pickerId = instanceId + '-picker';
	const primary = $derived($globalPickers[0] === instanceId);
	let open = $state(false);
	const expanded = $derived(!disabled && (primary ? $flavorPickerVisible : open));
	let touchApply = false;
	let root: HTMLDivElement;
	onMount(() => { hydrated = true; });
	$effect(() => {
		if (pickerOnly || !global || disabled) return;
		globalPickers.update(ids => [...ids, instanceId]);
		return () => {
			if (primary) flavorPickerVisible.set(false);
			globalPickers.update(ids => ids.filter(item => item !== instanceId));
		};
	});
	function setOpen(next: boolean) {
		if (primary) flavorPickerVisible.set(next);
		else open = next;
	}
	function selectFlavor(definition: FlavorDefinition) {
		if (disabled || readonly) return;
		preview = definition.name;
		const changed = selectedName !== definition.name;
		selected = definition.name;
		if (onSelect) onSelect(definition);
		else if (global) flavor.set(definition.name);
		if (changed) onChange?.(definition.name);
	}
	$effect(() => {
		if (!pickerOnly && !expanded) preview = null;
		if (disabled) open = false;
	});
	function paletteStyle(definition: FlavorDefinition) {
		// Missing palette values use Loaf's defaults, never the currently applied flavor.
		return Object.entries({
			'--loaf-surface': '#ffffff',
			'--loaf-text': '#282828',
			'--loaf-accent': '#4273fa',
			'--loaf-info': '#4273FA',
			'--loaf-surface-secondary': '#eaeef5',
			...definition.cssVariables
		})
			.map(([key, value]) => `${key}:${value}`)
			.join(';');
	}
</script>

<svelte:window
	onkeydown={() => {
		inputMode = 'keyboard';
	}}
/>


{#snippet flavorChoices()}
		<Input
			id={searchId}
			{disabled}
			placeholder="search for a flavor..."
			aria-label="search flavors"
			style="z-index: 2;"
			bind:value={searchQuery}
		/>

		{#if visibleFlavorDefinitions.length > 0}
		<div class="flavor-picker__list">
			{#each visibleFlavorDefinitions as definition (definition.name)}
				<button
					type="button" {disabled} aria-disabled={readonly}
					class="flavor-picker__row"
					class:loaf-disabled={disabled}
					class:flavor-picker__row--expanded={preview === definition.name ||
						selectedName === definition.name}
					style={paletteStyle(definition)}
					aria-label={`${!global ? 'select' : 'apply'} ${definition.name} flavor`}
					aria-pressed={selectedName === definition.name}
					onkeydown={() => {
						inputMode = 'keyboard';
						preview = definition.name;
					}}
					onpointerenter={(event) => {
						if (event.pointerType === 'mouse') {
							inputMode = 'mouse';
							preview = definition.name;
						}
					}}
					onpointerdown={(event) => {
						inputMode = event.pointerType;
						touchApply = preview === definition.name;
					}}
					onfocus={() => {
						if (inputMode !== 'touch') preview = definition.name;
					}}
					onclick={(event) => {
						if (event.detail !== 0 && inputMode === 'touch' && !touchApply) {
							preview = definition.name;
							return;
						}
						selectFlavor(definition);
					}}
				>
					{#if definition.iconSrc}
						<img class="flavor-picker__cover" src={definition.iconSrc} alt="" />
					{/if}
					<span class="flavor-picker__scrim"></span>
					{#if definition.iconSrc}<span class="flavor-picker__thumbnail">
							<img src={definition.iconSrc} alt="" />
						</span>{/if}
					<span class="flavor-info">
						<span class="flavor-picker__name">{definition.name}</span>
						{#if preview === definition.name || selectedName === definition.name}<span
								class="flavor-picker__description">{definition.description}</span
							>{/if}
						{#if selectedName === definition.name}<span class="flavor-picker__selected">selected</span
							>{/if}
					</span>
					<span class="flavor-picker__palette" aria-hidden="true"><i></i><i></i><i></i></span>
				</button>
			{/each}
		</div>
		{:else}
			<p class="flavor-picker__empty" role="status">
				{availableFlavorDefinitions.length === 0 ? 'no flavors available.' : `No flavors match “${searchQuery}”.`}
			</p>
		{/if}
{/snippet}

<div
	bind:this={root}
	id={id ?? (primary ? 'flavor-picker' : undefined)} role="group" aria-label={label} aria-labelledby={labelledBy ?? (label ? undefined : field.labelId)}
	aria-describedby={describedBy} aria-invalid={invalid}
	use:resetWithForm={() => {
		selected = global ? initialGlobal : initial;
		if (global && $flavor !== initialGlobal) flavor.set(initialGlobal);
		searchQuery = '';
		preview = null;
		setOpen(false);
	}}
	class={`flavor-picker ${className} ${pickerOnly ? 'flavor-picker--inline' : ''}`}
	{style}
>
	<FormValue {name} value={availableFlavorDefinitions.some(item => item.name === selectedName) ? selectedName : ''}
		{required} {disabled} {readonly} focus={() => root.querySelector<HTMLElement>('button, .input')?.focus()} />
	{#if pickerOnly}
		{#if title || description}
			<div class="flavor-picker__inline-heading">
				{#if title}<h3>{title}</h3>{/if}
				{#if description}<p>{description}</p>{/if}
			</div>
		{/if}
		{#if hydrated}{@render flavorChoices()}{/if}
	{:else}
		<FlavorPickerButton {disabled} aria-controls={pickerId + '__popover'} aria-expanded={expanded}
			onclick={() => setOpen(!expanded)} Icon={ButtonIcon} iconSrc={buttonIconSrc} />
		<Popover
			{expanded}
			id={pickerId}
			{title}
			{description}
			class="flavor-picker__popover"
			onDismiss={() => setOpen(false)}
		>
			{#if hydrated}{@render flavorChoices()}{/if}
		</Popover>
	{/if}
</div>

<style>
	:global(.flavor-picker__popover) {
		width: min(25rem, 100%);
		max-height: calc(100dvh - 5rem);
		min-height: 0;
	}
	.flavor-picker--inline {
		position: relative;
		inset: auto;
		z-index: auto;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		max-width: 100%;
		height: auto;
		min-width: 0;
		padding: 0;
		align-items: stretch;
		pointer-events: auto;
	}

	.flavor-picker__inline-heading {
		user-select: none;
		display: flex;
		flex-direction: column;
		gap: calc(var(--loaf-spacing-md) / 2);
	}

	.popover-header h3 {
		margin: 0;
	}
	.flavor-picker__inline-heading h3,
	.flavor-picker__inline-heading p {
		margin: 0;
	}

	.flavor-picker--inline .flavor-picker__list {
		max-height: min(32rem, 55vh);
		overflow-y: auto;
	}
	.flavor-picker__empty {
		margin: 0;
		padding: var(--loaf-spacing-md);
		color: var(--loaf-text-muted);
	}
	.flavor-picker__list {
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior: contain;

		overflow-anchor: none;
		min-height: 0;
		padding: var(--loaf-spacing-2xs);
		scrollbar-color: var(--loaf-text-muted) transparent;
		-webkit-mask-image: linear-gradient(
			to bottom,
			transparent 0%,
			black 20px,
			black calc(100% - 20px),
			transparent 100%
		);
		mask-image: linear-gradient(
			to bottom,
			transparent 0%,
			black 20px,
			black calc(100% - 20px),
			transparent 100%
		);
	}
	.flavor-picker__row {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: center;
		gap: var(--loaf-spacing-md);
		box-shadow: none;
		border: none;
		width: 100%;
		min-width: 0;
		box-sizing: border-box;
		min-height: 96px;
		padding: var(--loaf-spacing-sm);
		margin: 0;
		border: 0;
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface);
		color: var(--loaf-text);
		text-align: left;
		overflow: hidden;
		transition:
			min-height var(--loaf-duration-glide) var(--loaf-ease-fluid),
			background-color var(--loaf-duration-hover) var(--loaf-ease-out);
	}
	.flavor-picker__row + .flavor-picker__row {
		margin-top: 6px;
	}
	.flavor-picker__row:focus-visible {
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: var(--loaf-focus-offset);
	}
	.flavor-picker__row--expanded,
	.selected {
		min-height: 200px;
	}
	.flavor-picker__thumbnail {
		flex: 0 0 80px;
		width: 80px;
		height: 80px;
		overflow: hidden;
		transition: opacity var(--loaf-duration-enter) var(--loaf-ease-out);
		border-radius: var(--loaf-radius-md);
	}
	.flavor-picker__row[aria-pressed='true'] {
		background: var(--loaf-surface-selected);
	}
	.flavor-picker__row:hover:not(:disabled, [aria-disabled='true'], [aria-pressed='true']) {
		filter: none;
		background: var(--loaf-surface-hover);
	}
	.flavor-picker__row:active:not(:disabled, [aria-disabled='true']) {
		filter: none;
		background: var(--loaf-surface-pressed);
	}
	.flavor-picker__thumbnail img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.flavor-picker__cover,
	.flavor-picker__scrim {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: -1;
		opacity: 0;
	}
	.flavor-picker__cover {
		object-fit: cover;
		object-position: 50% 35%;
		display: block; 
	}
	.flavor-picker__scrim {
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--loaf-surface) 45%, transparent),
			var(--loaf-surface) 52%
		);
	}
	.flavor-picker__row--expanded .flavor-picker__cover {
		opacity: 1;
	}
	.flavor-picker__row--expanded .flavor-picker__scrim {
		opacity: 1;
	}
	.flavor-picker__row--expanded .flavor-picker__thumbnail {
		opacity: 0;
	}
	.flavor-info {
		display: flex;
		flex: 1 1 0%;
		min-width: 0;
		flex-direction: column;
		gap: 6px;
	}
	.flavor-picker__name {
		font-weight: var(--loaf-font-weight-bold);
		overflow-wrap: break-word;
		word-break: break-word;
	}
	.flavor-picker__description {
		font-size: var(--loaf-description-font-size);
		line-height: var(--loaf-line-height-compact);
	}
	.flavor-picker__selected {
		font-size: var(--loaf-font-size-md);
		font-weight: var(--loaf-font-weight-bold);
	}
	.flavor-picker__palette {
		display: flex;
		flex: 0 0 auto;
		gap: var(--loaf-spacing-xs);
		padding: 6px;
		border-radius: var(--loaf-radius-sm);
		background: var(--loaf-surface);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--loaf-text) 20%, transparent);
	}
	.flavor-picker__palette i {
		width: 30px;
		height: 50px;
		border-radius: var(--loaf-radius-sm);
		background: var(--loaf-text);
	}
	.flavor-picker__palette i:nth-child(2) {
		background: var(--loaf-accent);
	}
	.flavor-picker__palette i:nth-child(3) {
		background: var(--loaf-surface-secondary);
	}

	@media (prefers-reduced-motion: reduce) {
		.flavor-picker__row,
		.flavor-picker__thumbnail {
			transition: none;
		}
		.flavor-picker__row--expanded .flavor-picker__cover {
			animation: none;
		}
		:global(.flavor-picker__popover) {
			transition: none;
		}
	}
	.flavor-picker:not(.flavor-picker--inline) {
		--holder-padding: 12px;
		position: absolute;
		right: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: flex-start;
		gap: 5px;
		z-index: 10;
		pointer-events: none;
		padding: var(--holder-padding);
		width: 100%;
		height: 100%;
		box-sizing: border-box;
	}

	@media screen and (max-width: 37.5rem) {
		:global(.flavor-picker__popover) {
			width: 100%;
		}
	}
</style>
