<script lang="ts" generics="Item extends CarouselItemType">
	import CarouselItem from './CarouselItem.svelte';
	import RightArrow from '../icons/arrow-right.svelte';
	import LeftArrow from '../icons/arrow-left.svelte';
	import type { CarouselItemType } from '../../types/carousel.js';

	let {
		id,
		items = [],
		onSelect,
		defaultSelected = 0,
		visibleItems = 3,
		'aria-label': label = 'items',
		class: className = '',
		style
	}: {
		id: string;
		items?: Item[];
		onSelect?: (item: Item) => void;
		defaultSelected?: number;
		visibleItems?: number;
		'aria-label'?: string;
		class?: string;
		style?: string;
	} = $props();

	let selectedIndex = $derived(Number.isFinite(defaultSelected) ? Math.trunc(defaultSelected) : 0);
	const activeIndex = $derived(items.length === 0 ? -1 : Math.min(Math.max(selectedIndex, 0), items.length - 1));
	const count = $derived(Math.max(1, Math.min(items.length, Number.isFinite(visibleItems) ? Math.trunc(visibleItems) : 3)));
	const lastStart = $derived(Math.max(0, items.length - count));
	const startIndex = $derived(Math.min(lastStart, Math.max(0, activeIndex - Math.floor((count - 1) / 2))));
	const position = $derived(`${activeIndex + 1} / ${items.length}`);

	let track: HTMLDivElement;
	let offset = $state(0);
	let dragging = $state(false);
	let gesture: { pointerId: number; x: number; y: number; step: number; direction: number } | undefined;
	let suppressClick = false;

	function select(index: number) {
		if (index < 0 || index >= items.length) return;
		selectedIndex = index;
		onSelect?.(items[index]);
	}

	function startDrag(event: PointerEvent) {
		if (gesture || !event.isPrimary || event.button !== 0) return;
		suppressClick = false;
		if (items.length < 2 || (event.target instanceof Element &&
			event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [draggable="true"]'))) return;
		const first = track.children[0].getBoundingClientRect();
		const second = track.children[1].getBoundingClientRect();
		const distance = second.left - first.left;
		if (!distance) return;
		gesture = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, step: Math.abs(distance), direction: Math.sign(distance) };
	}

	function moveDrag(event: PointerEvent & { currentTarget: HTMLDivElement }) {
		if (!gesture || gesture.pointerId !== event.pointerId) return;
		const dx = event.clientX - gesture.x;
		const dy = event.clientY - gesture.y;
		if (!dragging) {
			if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) { gesture = undefined; return; }
			if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return;
			event.currentTarget.setPointerCapture(event.pointerId);
			dragging = true;
		}
		event.preventDefault();
		const travel = -dx * gesture.direction;
		const bounded = Math.min((lastStart - startIndex) * gesture.step, Math.max(-startIndex * gesture.step, travel));
		offset = -bounded * gesture.direction;
	}

	function finishDrag(event: PointerEvent, commit = false) {
		if (!gesture || gesture.pointerId !== event.pointerId) return;
		const { x, direction, step } = gesture;
		gesture = undefined;
		if (!dragging) return;
		dragging = false;
		offset = 0;
		suppressClick = commit;
		if (!commit) return;
		const moved = -(event.clientX - x) * direction / step;
		const nearest = Math.min(items.length - 1, Math.max(0, activeIndex + Math.sign(moved) * Math.round(Math.abs(moved))));
		if (nearest !== activeIndex) select(nearest);
	}
</script>

<div class="carousel {className}" {id} {style} style:--_loaf-carousel-count={count} role="group" aria-roledescription="carousel" aria-label={label}>
	{#if items.length > 1}
		<button type="button" class="carousel__arrow" aria-label="previous" aria-controls={`${id}-items`} aria-disabled={activeIndex === 0} onclick={() => select(activeIndex - 1)}>
			<LeftArrow width="20" height="20" aria-hidden="true" />
		</button>
	{/if}
	<div
		id={`${id}-items`}
		class="carousel__viewport"
		class:carousel__viewport--draggable={items.length > 1}
		class:carousel__viewport--dragging={dragging}
		role="group"
		aria-label="slides"
		onpointerdown={startDrag}
		onpointermove={moveDrag}
		onpointerup={(event) => finishDrag(event, true)}
		onpointercancel={(event) => finishDrag(event)}
		onlostpointercapture={(event) => finishDrag(event)}
		onpointerleave={(event) => { if (!dragging) finishDrag(event); }}
		onclickcapture={(event) => {
			if (!suppressClick || event.detail === 0) return;
			suppressClick = false;
			event.preventDefault();
			event.stopPropagation();
		}}
	>
		<div class="carousel__track" bind:this={track} style:--_loaf-carousel-start={startIndex} style:--_loaf-carousel-drag={`${offset}px`}>
			{#each items as item, index (item)}
				<div class="carousel__slide" class:carousel__slide--active={index === activeIndex} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${items.length}`} inert={index < startIndex || index >= startIndex + count}>
					<CarouselItem {item} isActive={index === activeIndex} onSelect={() => select(index)} />
				</div>
			{/each}
		</div>
	</div>
	{#if items.length > 1}
		<button type="button" class="carousel__arrow" aria-label="next" aria-controls={`${id}-items`} aria-disabled={activeIndex >= items.length - 1} onclick={() => select(activeIndex + 1)}>
			<RightArrow width="20" height="20" aria-hidden="true" />
		</button>
	{/if}
	{#if items.length}
		<span class="carousel__status" aria-live="polite" aria-atomic="true">{items[activeIndex]?.title ? `${items[activeIndex].title}, ` : ''}{position}</span>
	{/if}
</div>

<style>
	.carousel {
		display: flex;
		align-items: center;
		gap: var(--loaf-gap-inline);
		inline-size: fit-content;
		max-inline-size: 100%;
		margin-inline: auto;
	}

	.carousel__viewport {
		flex: 0 1 auto;
		/* Leave room for the default 8.125rem item to scale when active. */
		inline-size: calc(
			var(--_loaf-carousel-count) * var(--loaf-carousel-item-width, 9rem)
			+ (var(--_loaf-carousel-count) - 1) * var(--loaf-gap-stack)
		);
		min-inline-size: 0;
		overflow-x: clip;
	}

	.carousel__viewport--draggable { touch-action: pan-y pinch-zoom; }
	.carousel__viewport--draggable:hover { cursor: grab; }
	.carousel__viewport--dragging { cursor: grabbing; user-select: none; }

	.carousel__track {
		--_loaf-carousel-gap: min(var(--loaf-gap-stack), calc(50% / var(--_loaf-carousel-count)));
		--_loaf-carousel-step: calc((100% + var(--_loaf-carousel-gap)) / var(--_loaf-carousel-count));
		--_loaf-carousel-direction: -1;
		display: flex;
		align-items: stretch;
		gap: var(--_loaf-carousel-gap);
		padding-block: var(--loaf-control-padding-x-lg);
		transform: translateX(calc(var(--_loaf-carousel-start) * var(--_loaf-carousel-step) * var(--_loaf-carousel-direction) + var(--_loaf-carousel-drag)));
		transition: transform var(--loaf-duration-glide) var(--loaf-ease-fluid);
	}

	.carousel__track:dir(rtl) { --_loaf-carousel-direction: 1; }
	.carousel__viewport--dragging .carousel__track { transition: none; }
	.carousel__slide {
		flex: 0 0 calc(var(--_loaf-carousel-step) - var(--_loaf-carousel-gap));
		min-inline-size: 0;
	}

	.carousel__slide--active {
		animation: carousel-focus var(--loaf-duration-enter) var(--loaf-ease-out);
	}

	@keyframes carousel-focus {
		from { transform: scale(var(--loaf-press-scale)); }
		to { transform: scale(1); }
	}

	.carousel__arrow {
		flex: none;
		min-inline-size: var(--loaf-touch-target);
		min-block-size: var(--loaf-touch-target);
		padding: var(--loaf-control-padding-y-sm);
		border-radius: var(--loaf-radius-circle);
	}

	.carousel__arrow[aria-disabled='true'] { opacity: 0.5; cursor: default; }
	.carousel__arrow:dir(rtl) :global(svg) { transform: scaleX(-1); }
	.carousel__status {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		clip-path: inset(50%);
		overflow: hidden;
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.carousel__track { transition: none; }
		.carousel__slide--active { animation: none; }
	}
</style>
