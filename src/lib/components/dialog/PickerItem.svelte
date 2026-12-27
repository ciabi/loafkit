<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { DialogPickerItem } from '../../types/dialog.js';

	type Props = {
		item: DialogPickerItem;
		number: number;
		onSelect?: (item: DialogPickerItem) => void;
		itemContent?: Snippet<[DialogPickerItem, number]>;
	};

	const { item, number, onSelect, itemContent }: Props = $props();

	const itemType = $derived(item.type ?? 'photo');

	const imageSource = $derived(item.thumbnailSrc ?? item.imageSrc);
	let imageState = $derived({
		source: imageSource,
		loaded: false,
		errored: false
	});

	const loaded = (event: Event) => {
		const source = (event.currentTarget as HTMLImageElement).getAttribute('src') ?? undefined;
		if (source === imageSource) {
			imageState = { source, loaded: true, errored: false };
		}
	};
	const failed = (event: Event) => {
		const source = (event.currentTarget as HTMLImageElement).getAttribute('src') ?? undefined;
		if (source === imageSource) {
			imageState = { source, loaded: true, errored: true };
		}
	};

	const isLoaded = $derived(imageState.source === imageSource && imageState.loaded);
	const hasError = $derived(imageState.source === imageSource && imageState.errored);
</script>

<button
	class="picker-item"
	type="button"
	aria-label={item.label ?? `${itemType} ${number}`}
	onclick={() => {
		if (onSelect) {
			onSelect(item);
		}
	}}
>
	{#if itemContent}
		{@render itemContent(item, number)}
	{:else}
		<div class="picker-type" aria-hidden="true">
			{#if item.Icon}
				<item.Icon />
			{:else if item.iconSrc}
				<img src={item.iconSrc} alt="" />
			{:else if itemType === 'video'}
				🎥
			{:else if itemType === 'gif'}
				🎞️
			{:else}
				📷
			{/if}
		</div>

		{#if imageSource && !hasError}
			{#key imageSource}
				<img
					class="picker-image"
					src={imageSource}
					class:loading={!isLoaded}
					class:video-thumbnail={['video', 'gif'].includes(itemType)}
					onload={loaded}
					onerror={failed}
					alt="{itemType} {number}"
				/>
			{/key}
		{:else}
			<div class="picker-placeholder">{item.label ?? `option ${number}`}</div>
		{/if}
		{#if item.label}
			<div class="picker-text absolute">
				{item.label}
			</div>
		{/if}
		{#if imageSource && !isLoaded && !hasError}
			<div class="skeleton"></div>
		{/if}
	{/if}
</button>

<style>
	.picker-item {
		position: relative;
		background: none;
		padding: 0;
		display: flex;
		flex-direction: column;
		box-shadow: none;
		border-radius: var(--loaf-radius-sm);
		overflow: hidden;
	}

	.picker-item:focus-visible::after {
		content: '';
		width: 100%;
		height: 100%;
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: var(--loaf-focus-offset);
		border-radius: inherit;
	}

	.picker-image {
		width: 100%;
		height: 100%;

		aspect-ratio: 1/1;
		pointer-events: all;

		object-fit: cover;
		border-radius: inherit;
		opacity: 1;
		transition: opacity var(--loaf-duration-hover) var(--loaf-ease-out);
	}

	@media (prefers-reduced-motion: reduce) {
		.picker-image {
			transition: none;
		}
	}

	.skeleton {
		width: 100%;
		height: 100%;
		position: absolute;
		z-index: 1;
		background: var(--loaf-surface-secondary);
		border-radius: inherit;
	}

	.picker-image.loading {
		opacity: 0;
	}

	.picker-image.video-thumbnail {
		pointer-events: none;
	}

	.picker-item:active .picker-image {
		opacity: 0.75;
	}

	@media (hover: hover) {
		.picker-item:hover:not(:active) .picker-image {
			opacity: 0.8;
		}
	}

	.picker-type {
		position: absolute;
		color: var(--loaf-white);
		background: rgba(0, 0, 0, 0.5);
		width: 1.5rem;
		height: 1.5rem;
		z-index: 3;

		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;

		top: var(--loaf-spacing-xs);
		left: var(--loaf-spacing-xs);

		border-radius: var(--loaf-radius-xs);

		pointer-events: none;
		font-size: var(--loaf-font-size-xs);
	}

	.picker-type :global(img) {
		width: var(--loaf-icon-size-sm);
		height: var(--loaf-icon-size-sm);
		object-fit: contain;
	}

	.picker-placeholder {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		padding: 1rem;
		background: var(--loaf-surface-secondary);
		color: var(--loaf-text);
	}

	.picker-text {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		background: rgba(0, 0, 0, 0.7);
		color: var(--loaf-white);
		padding: var(--loaf-spacing-xs) var(--loaf-spacing-xs);
		font-size: var(--loaf-font-size-xs);
		text-align: center;
		z-index: 2;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
