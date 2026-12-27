<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import type { DialogButton } from '../../types/dialog.js';
	import type { DialogPickerItem } from '../../types/dialog.js';

	import DialogContainer from './DialogContainer.svelte';
	import PickerItem from './PickerItem.svelte';
	import DialogButtons from './DialogButtons.svelte';

	let {
		id,
		open = $bindable(true),
		title = 'select an option',
		description = 'choose from the options below',
		iconSrc,
		Icon,
		iconContent,
		itemContent,
		children,
		footer,
		items = undefined,
		buttons = undefined,
		onSelect = undefined,
		dismissible = true,
		managed = false,
		onClose,
		close = $bindable(() => {}),
		class: className = '',
		style,
		'aria-label': ariaLabel
	}: {
		id: string;
		open?: boolean;
		title?: string;
		description?: string;
		iconSrc?: string;
		Icon?: Component;
		iconContent?: Snippet;
		itemContent?: Snippet<[DialogPickerItem, number]>;
		children?: Snippet;
		footer?: Snippet<[() => void]>;
		items?: DialogPickerItem[];
		buttons?: DialogButton[];
		onSelect?: (item: DialogPickerItem) => void;
		dismissible?: boolean;
		managed?: boolean;
		onClose?: () => void;
		close?: () => void;
		class?: string;
		style?: string;
		'aria-label'?: string;
	} = $props();
</script>

<DialogContainer
	{id}
	{dismissible}
	{managed}
	{onClose}
	class={className}
	{style}
	aria-label={ariaLabel}
	aria-labelledby={title ? `dialog-${id}-title` : undefined}
	bind:close
	bind:open
>
	<div class="dialog-body picker-dialog" class:three-columns={items && items.length <= 3}>
		<div class="popup-header">
			<div class="popup-title-container">
				{#if iconContent}
					<span class="popup-icon" aria-hidden="true">{@render iconContent()}</span>
				{:else if Icon}
					<span class="popup-icon" aria-hidden="true"><Icon /></span>
				{:else if iconSrc}
					<img class="popup-icon" src={iconSrc} alt="" />
				{/if}
				{#if title}<h2 id="dialog-{id}-title" class="popup-title">{title}</h2>{/if}
			</div>
			{#if description}<div class="loaf-subtext popup-description">{description}</div>{/if}
		</div>
		{#if children}
			<div class="picker-content">{@render children()}</div>
		{/if}
		{#if items?.length}
			<div class="picker-body">
				{#each items as item, i (item)}
					<PickerItem {item} number={i + 1} {onSelect} {itemContent} />
				{/each}
			</div>
		{/if}
		{#if footer}
			{@render footer(close)}
		{:else if buttons}
			<DialogButtons {buttons} active={open} closeFunc={close} />
		{/if}
	</div>
</DialogContainer>

<style>
	.picker-dialog {
		--picker-item-size: clamp(
			4rem,
			calc(
				(
						100dvw - var(--loaf-safe-area-left) - var(--loaf-safe-area-right) - 2rem -
							var(--loaf-popup-padding) * 2 -
							var(--loaf-spacing-sm) * 2 - var(--picker-item-gap) * 2
					) /
					3
			),
			7.5rem
		);
		--picker-item-gap: var(--loaf-spacing-xs);
		--picker-item-area: calc(var(--picker-item-size) + var(--picker-item-gap));

		gap: var(--loaf-spacing-md);
		max-height: calc(100% - 2rem);
		max-width: calc(100% - 2rem);
		width: auto;
	}

	.popup-header {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--loaf-spacing-2xs);
		width: 95%;
	}

	.popup-title-container {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--loaf-control-gap);
		color: var(--loaf-text);
	}

	.popup-icon {
		width: var(--loaf-icon-size-lg);
		height: var(--loaf-icon-size-lg);
		object-fit: contain;
	}

	.popup-title {
		font-size: var(--loaf-font-size-lg);
		line-height: var(--loaf-line-height-tight);
	}

	.popup-description {
		font-size: var(--loaf-font-size-xs);
		padding: 0;
	}

	.picker-body {
		min-height: 0;
		overflow-y: auto;
		padding: var(--loaf-spacing-sm);
		box-sizing: border-box;
		overscroll-behavior: contain;
		display: grid;
		justify-items: center;
		grid-template-columns: repeat(4, var(--picker-item-size));
		gap: var(--picker-item-gap);
	}

	.picker-content {
		width: 100%;
		min-height: 0;
		overflow-y: auto;
		padding: var(--loaf-spacing-sm);
		box-sizing: border-box;
		overscroll-behavior: contain;
	}

	.three-columns .picker-body {
		grid-template-columns: 1fr 1fr 1fr;
	}

	.three-columns .popup-header {
		max-width: calc(var(--picker-item-area) * 3);
	}

	:global(.picker-item) {
		width: var(--picker-item-size);
		height: var(--picker-item-size);
	}

	@media screen and (max-width: 37.5rem) {
		.picker-body {
			grid-template-columns: 1fr 1fr 1fr;
		}

		.popup-header {
			max-width: calc(var(--picker-item-area) * 3);
		}
	}
</style>
