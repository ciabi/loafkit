<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import Popover from '../misc/Popover.svelte';
	import FlavorPickerButton from './FlavorPickerButton.svelte';
	import { flavorPickerVisible } from '../../state/flavor-picker-visibility.js';
	import type { FlavorDefinition } from '../../types/flavor-definition.js';
	import { flavorDefinitions } from '../../state/flavor-registry.js';
	import { flavor } from '../../state/flavors.js';
	import Input from '$components/inputs-and-buttons/Input.svelte';
	let {
		title = 'flavors',
		description = 'pick your favorite',
		pickerOnly = false,
		flavors,
		onSelect,
		selected,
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
	const selectedName = $derived(selected ?? $flavor);
	let touchApply = false;
	onMount(() => {
		hydrated = true;
	});
	function selectFlavor(definition: FlavorDefinition) {
		preview = definition.name;
		if (flavors !== undefined) onSelect?.(definition);
		else if (onSelect) onSelect(definition);
		else flavor.set(definition.name);
	}
	$effect(() => {
		if (!pickerOnly && !$flavorPickerVisible) preview = null;
	});
	function paletteStyle(definition: FlavorDefinition) {
		// Missing palette values use Loaf's defaults, never the currently applied flavor.
		return Object.entries({
			'--loaf-surface': '#ffffff',
			'--loaf-text': '#282828',
			'--loaf-accent': '#4273fa',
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
			name="flavor-search"
			placeholder="search for a flavor..."
			aria-label="search flavors"
			style="z-index: 2;"
			bind:value={searchQuery}
		/>

		{#if visibleFlavorDefinitions.length > 0}
		<div class="flavor-picker__list">
			{#each visibleFlavorDefinitions as definition (definition.name)}
				<button
					type="button"
					class="flavor-picker__row"
					class:flavor-picker__row--expanded={preview === definition.name ||
						selectedName === definition.name}
					style={paletteStyle(definition)}
					aria-label={`${flavors !== undefined || onSelect ? 'select' : 'apply'} ${definition.name} flavor`}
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
	id={pickerOnly ? undefined : 'flavor-picker'}
	class={`flavor-picker ${className} ${pickerOnly ? 'flavor-picker--inline' : ''}`}
	{style}
>
	{#if pickerOnly}
		{#if title || description}
			<div class="flavor-picker__inline-heading">
				{#if title}<h3>{title}</h3>{/if}
				{#if description}<p>{description}</p>{/if}
			</div>
		{/if}
		{#if hydrated}{@render flavorChoices()}{/if}
	{:else}
		<FlavorPickerButton Icon={ButtonIcon} iconSrc={buttonIconSrc} />
		<Popover
			expanded={$flavorPickerVisible}
			id="flavor-picker"
			{title}
			{description}
			class="flavor-picker__popover"
			onDismiss={() => flavorPickerVisible.set(false)}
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
		padding: 3px;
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
		gap: 12px;
		box-shadow: none;
		border: none;
		width: 100%;
		min-width: 0;
		box-sizing: border-box;
		min-height: 96px;
		padding: 8px;
		margin: 0;
		border: 0;
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface);
		color: var(--loaf-text);
		text-align: left;
		overflow: hidden;
		transition: all 280ms var(--loaf-ease-fluid);
	}
	.flavor-picker__row + .flavor-picker__row {
		margin-top: 6px;
	}
	.flavor-picker__row:focus-visible {
		outline: 2px solid var(--loaf-text);
		outline-offset: 1px;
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
		transition: opacity 200ms;
		border-radius: var(--loaf-radius-md);
	}
	.flavor-picker__row:hover {
		filter: none;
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
		animation: flavor-picker-pan 18s ease-in-out infinite alternate;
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
		font-weight: 700;
		overflow-wrap: break-word;
		word-break: break-word;
	}
	.flavor-picker__description {
		font-size: 0.875rem;
		line-height: 1.4;
	}
	.flavor-picker__selected {
		font-size: 1rem;
		font-weight: 700;
	}
	.flavor-picker__palette {
		display: flex;
		flex: 0 0 auto;
		gap: 4px;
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
	@keyframes flavor-picker-pan {
		from {
			transform: scale(1.08) translateY(-2%);
		}
		to {
			transform: scale(1.18) translateY(3%);
		}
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
	#flavor-picker {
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
</style>
