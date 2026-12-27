<script lang="ts">
	import type { CarouselItemType } from '../../types/carousel.js';

	let {
		item,
		isActive,
		onSelect
	}: { item: CarouselItemType; isActive: boolean; onSelect?: (item: CarouselItemType) => void } =
		$props();

	let thisItem: HTMLElement;

	const scrollToItem = (ele: HTMLElement) => {
		const carousel = ele.parentElement;

		if (!carousel || carousel.scrollWidth <= carousel.clientWidth) return;

		carousel.scrollTo({
			left: ele.offsetLeft - (carousel.clientWidth - ele.offsetWidth) / 2,
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		});
	};

	$effect(() => {
		if (isActive) {
			scrollToItem(thisItem);
		}
	});
</script>

<button
	type="button"
	class="carousel-item"
	class:active={isActive}
	bind:this={thisItem}
	onclick={() => onSelect?.(item)}
>
	<div class="title">{item.title}</div>
	{#if item.imageSrc}
		<img src={item.imageSrc} alt={item.title} />
	{/if}
	{#if item.description}
		<div class="loaf-subtext">{item.description}</div>
	{/if}
</button>

<style>
	.carousel-item {
		display: flex;
		flex-direction: column;
		flex: 0 0 auto; /* don’t shrink the item completely */

		gap: calc(var(--loaf-spacing-md) / 2);
		z-index: var(--loaf-z-raised);
		background-color: transparent !important;
		max-width: 8.125rem;
		/* Image and text set the size; small items still keep the touch floor. */
		min-block-size: var(--loaf-touch-target);
		color: var(--loaf-text);
		scroll-snap-align: start;
	}

	.carousel-item img {
		width: 100%;
		height: 100%;
		max-width: 8.125rem; /* force exact width */
		max-height: 8.125rem; /* force exact height */
		flex-shrink: 0;
		aspect-ratio: 1/1;
		object-fit: cover;
		border-radius: var(--loaf-radius-md);
	}

	.carousel-item.active {
		transform: scale(1.1);
		z-index: var(--loaf-z-sticky);
	}

	.carousel-item.active img {
		border: var(--loaf-border-color) solid var(--loaf-border-width);
		box-shadow: var(--loaf-shadow-md);
	}
</style>
