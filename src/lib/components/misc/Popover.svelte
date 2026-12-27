<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		expanded,
		id,
		title,
		description,
		dismissible = true,
		onDismiss,
		class: className = '',
		style,
		children
	}: {
		expanded: boolean;
		id: string;
		title?: string;
		description?: string;
		dismissible?: boolean;
		onDismiss?: (reason: 'escape' | 'outside') => void;
		class?: string;
		style?: string;
		children: Snippet;
	} = $props();

	let popover: HTMLDivElement;

	$effect(() => {
		if (!expanded || !dismissible || !popover) return;

		const doc = popover.ownerDocument;
		const popoverId = `${id}__popover`;
		const getTrigger = () =>
			[...doc.querySelectorAll<HTMLElement>('[aria-controls]')].find((element) =>
				element.getAttribute('aria-controls')?.split(/\s+/).includes(popoverId)
			);
		const isTriggerTarget = (target: EventTarget | null) => {
			if (!target || typeof (target as Node).nodeType !== 'number') return false;
			return Boolean(getTrigger()?.contains(target as Node));
		};
		const handlePointerDown = (event: PointerEvent) => {
			const target = event.target as Element | null;
			const owners = target?.closest<HTMLElement>('[data-popover-owners]')?.dataset.popoverOwners?.split(/\s+/) ?? [];
			const ownedTopLayer = owners.includes(popoverId);
			if (!popover.contains(event.target as Node) && !isTriggerTarget(event.target) && !ownedTopLayer) {
				onDismiss?.('outside');
			}
		};
		const handleKeydown = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || event.defaultPrevented) return;

			const active = doc.activeElement;
			const activePopover = active?.closest<HTMLElement>('.popover-container.expanded');
			const trigger = getTrigger();
			if (
				(activePopover && activePopover !== popover) ||
				(active && !popover.contains(active) && !trigger?.contains(active))
			) {
				return;
			}

			event.preventDefault();
			event.stopImmediatePropagation();
			onDismiss?.('escape');
			trigger?.focus({ preventScroll: true });
		};

		doc.addEventListener('pointerdown', handlePointerDown, true);
		doc.addEventListener('keydown', handleKeydown);
		return () => {
			doc.removeEventListener('pointerdown', handlePointerDown, true);
			doc.removeEventListener('keydown', handleKeydown);
		};
	});
</script>

<div
	bind:this={popover}
	id={id + '__popover'}
	class="popover-container {className}"
	{style}
	aria-hidden={!expanded}
	inert={!expanded}
	class:expanded
>
	<div id={id + '__header'} class="popover-header">
		{#if title}
			<h3>{title}</h3>
		{/if}
		{#if description}
			<div class="popover-description">{description}</div>
		{/if}
	</div>
	{@render children()}
</div>

<style>
	.popover-header {
		user-select: none;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
	}

	.popover-header h3 {
		margin: 0;
	}

	.popover-container {
		padding: var(--loaf-spacing-md) var(--loaf-popup-padding);
		background: var(--loaf-popover-bg);
		border-radius: var(--loaf-overlay-radius);
		border: var(--loaf-border-color) solid var(--loaf-border-width);
		display: flex;
		flex-direction: column;
		filter: drop-shadow(0 0 0.5rem var(--loaf-popover-glow))
			drop-shadow(0 0 0.625rem var(--loaf-popover-glow));
		position: relative;
		gap: var(--loaf-spacing-xs);
		top: var(--loaf-spacing-xs);
		z-index: var(--loaf-z-popover);
		opacity: 0;
		transform: scale(0);
		transform-origin: top right;
		transition:
			transform 0.3s cubic-bezier(0.53, 0.05, 0.23, 1.15),
			opacity 0.25s cubic-bezier(0.53, 0.05, 0.23, 0.99);

		will-change: transform, opacity;

		pointer-events: all;
		max-width: 100%;
		max-height: 100%;
	}

	.popover-container.expanded {
		opacity: 1;
		transform: scale(1);
	}

	@media (prefers-reduced-motion: reduce) {
		.popover-container {
			transition: none;
			will-change: auto;
		}
	}
</style>
