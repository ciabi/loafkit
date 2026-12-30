<script lang="ts">
	import type { Snippet } from 'svelte';
	import Card from '../misc/Card.svelte';
	import type { CarouselItemType } from '../../types/carousel.js';

	let { item, isActive, onSelect, children }: {
		item: CarouselItemType;
		isActive: boolean;
		onSelect?: (item: CarouselItemType) => void;
		children?: Snippet<[active: boolean]>;
	} = $props();
	const content = $derived(children ?? item.children);
</script>

{#if content}
	{@render content(isActive)}
{:else if !item.imageSrc}
	<div class="carousel-item-card" class:active={isActive} aria-current={isActive ? 'true' : undefined}>
		<Card
			variant="elevated"
			title={item.title}
			description={item.description}
			style="text-align: center; overflow-wrap: anywhere; --"
			onclick={() => onSelect?.(item)}
		/>
	</div>
{:else}
	<button
		type="button"
		class="carousel-item"
		class:active={isActive}
		aria-current={isActive ? 'true' : undefined}
		onclick={() => onSelect?.(item)}
	>
		<div class="title">{item.title}</div>
		<img src={item.imageSrc} alt={item.title ?? ''} draggable="false" />
		{#if item.description}<div class="loaf-subtext">{item.description}</div>{/if}
	</button>
{/if}

<style>
	.carousel-item {
		display: flex;
		flex-direction: column;
		gap: calc(var(--loaf-spacing-md) / 2);
		margin-inline: auto;
		max-inline-size: min(100%, 8.125rem);
		min-block-size: var(--loaf-touch-target);
		z-index: var(--loaf-z-raised);
		border: none;
		background: transparent !important;
		box-shadow: none;
		color: var(--loaf-text);
		overflow-wrap: anywhere;
	}

	.carousel-item img {
		width: 100%;
		height: 100%;
		max-width: 8.125rem;
		max-height: 8.125rem;
		flex-shrink: 0;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: var(--loaf-radius-md);
	}

	.carousel-item-card {
		display: grid;
		block-size: 100%;
		max-inline-size: min(100% / 1.1, 8.125rem);
		margin-inline: auto;
	}

	.carousel-item.active,
	.carousel-item-card.active {
		transform: scale(1.1);
		z-index: var(--loaf-z-sticky);
	}

	.carousel-item.active img {
		border: var(--loaf-border-color) solid var(--loaf-border-width);
		box-shadow: var(--loaf-shadow-md);
	}
</style>
