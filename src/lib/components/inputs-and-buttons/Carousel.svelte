<script lang="ts">
	import CarouselItem from './CarouselItem.svelte';
	import { onMount, tick } from 'svelte';
	import RightArrow from '../icons/arrow-right.svelte';
	import LeftArrow from '../icons/arrow-left.svelte';
	import type { CarouselItemType } from '../../types/carousel.js';

	let {
		id,
		items = [],
		onSelect,
		defaultSelected = 0,
		class: className = '',
		style
	}: {
		id: string;
		items?: CarouselItemType[];
		onSelect?: (item: CarouselItemType) => void;
		defaultSelected?: number;
		class?: string;
		style?: string;
	} = $props();

	let selectedIndex = $derived(defaultSelected);
	const activeItem = $derived(
		items.length === 0 ? -1 : Math.min(Math.max(selectedIndex, 0), items.length - 1)
	);
	let carousel: HTMLElement;

	let showLeftScroll = $state(false);
	let showRightScroll = $state(false);

	onMount(() => {
		updateScrollState();
		const handleResize = () => updateScrollState();
		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	});

	// update arrow visibility when scrolling
	const updateScrollState = () => {
		const maxPos = carousel.scrollWidth - carousel.clientWidth;

		showLeftScroll = carousel.scrollLeft > 1;
		showRightScroll = carousel.scrollLeft < maxPos;
	};

	$effect(() => {
		const itemCount = items.length;
		tick().then(() => {
			if (carousel && itemCount === items.length) updateScrollState();
		});
	});

	const scroll = (direction: 'left' | 'right') => {
		const currentPos = carousel.scrollLeft;
		const step = carousel.querySelector<HTMLElement>('.carousel-item')?.offsetWidth ?? 250;

		const newPos = direction === 'left' ? currentPos - step : currentPos + step;

		carousel.scroll({
			left: newPos,
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		});
	};
</script>

	<div class="carousel {className}" {id} {style}>
	<div class="carousel-items" bind:this={carousel} onscroll={updateScrollState}>
		{#each items as item, index (item)}
			<CarouselItem
				{item}
				onSelect={() => {
					selectedIndex = index;
					onSelect?.(item);
				}}
				isActive={index === activeItem}
			/>
		{/each}
	</div>
	<div class="carousel-arrows">
		<button
			type="button"
			class="carousel-arrow left"
			onclick={() => scroll('left')}
			class:loaf-hidden={!showLeftScroll}
			aria-disabled={activeItem <= 0}
			aria-label="previous"
		>
			<LeftArrow class="loaf-icon" />
		</button>
		<button
			type="button"
			class="carousel-arrow right"
			onclick={() => scroll('right')}
			class:loaf-hidden={!showRightScroll}
			aria-disabled={activeItem < 0 || activeItem >= items.length - 1}
			aria-label="next"
		>
			<RightArrow class="loaf-icon" />
		</button>
	</div>
</div>

<style>
	.carousel {
		display: flex;
		flex-direction: column;
		flex-wrap: nowrap;
		position: relative;
		width: 100%;
		/* SO ITEMS DONT GET CUT OFF AT BEGINNING DAMN THIS TOOK LONG */
		justify-content: flex-start;
		/* */
	}

	.carousel-items {
		display: flex;
		flex-direction: row;
		position: relative;
		width: 100%;
		gap: var(--loaf-spacing-md);
		/* SO ITEMS DONT GET CUT OFF AT BEGINNING DAMN THIS TOOK LONG */
		padding: 1rem 1.5rem;

		align-items: flex-start;
		justify-content: flex-start;
		/* */
		overflow-x: auto;
		overflow-y: hidden;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		touch-action: pan-x;
		scroll-padding-left: 6rem;
		scroll-padding-right: 6rem;
		mask-image: linear-gradient(
			/* this confused me so ill explain it */ to right,
			transparent,
			/* start fully invisible */ black 10%,
			/* fade to fully visible by 0.625rem in */ black 90%,
			/* stay visible until 90% across */ transparent /* fade back out toward the end */
		);
	}

	.carousel::-webkit-scrollbar {
		display: none;
	}

	:global(button.carousel-item) {
		background: none;
		border: none;
		padding: 0;
		box-shadow: none;
		color: var(--loaf-text);
	}

	.carousel-arrows {
		display: flex;
		flex-direction: row;
		align-items: center;
		position: absolute;
		pointer-events: none;
		width: 100%;
		height: 100%;
		z-index: 4;
		overflow: hidden;
		transition: opacity 0.2s;
	}

	.carousel-arrow {
		position: absolute;
		pointer-events: all;
		color: var(--loaf-text);
		background: var(--loaf-surface);
		border-radius: 50%;
		padding: 0.75rem;

		&.hidden {
			visibility: hidden;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.carousel * {
			transition-duration: 0.01ms !important;
			scroll-behavior: auto !important;
		}
	}

	.carousel-arrow.left {
		left: 0.625rem;
	}

	.carousel-arrow.right {
		right: 0.625rem;
	}

	@media (pointer: coarse) {
		.carousel-arrow {
			min-width: 2.75rem;
		}
	}
</style>
