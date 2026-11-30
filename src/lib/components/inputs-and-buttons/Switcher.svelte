<script lang="ts">
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';

	let {
		children,
		fullWidth = false,
		description = '',
		id,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		'aria-describedby': ariaDescribedBy,
		invalid = false,
		class: className = '',
		style
	}: {
		children?: Snippet;
		fullWidth?: boolean;
		description?: string;
		id?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		invalid?: boolean;
		class?: string;
		style?: string;
	} = $props();

	let switcherElement: HTMLDivElement;
	let highlightElement: HTMLDivElement;
	const uniqueId = $props.id();
	const descriptionId = `${uniqueId}-description`;
	let describedBy = $derived(
		[ariaDescribedBy, description ? descriptionId : undefined].filter(Boolean).join(' ') || undefined
	);

	onMount(() => {
		let frame = 0;

		const updateHighlight = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const activeButton = switcherElement.querySelector('button.loaf-active');

				if (!activeButton) {
					highlightElement.hidden = true;
					return;
				}

				const switcherBounds = switcherElement.getBoundingClientRect();
				const buttonBounds = activeButton.getBoundingClientRect();

				highlightElement.hidden = false;
				highlightElement.style.width = `${buttonBounds.width}px`;
				highlightElement.style.height = `${buttonBounds.height}px`;
				highlightElement.style.transform = `translate(${buttonBounds.left - switcherBounds.left - switcherElement.clientLeft + switcherElement.scrollLeft}px, ${buttonBounds.top - switcherBounds.top - switcherElement.clientTop + switcherElement.scrollTop}px)`;
			});
		};

		const mutationObserver = new MutationObserver(updateHighlight);
		mutationObserver.observe(switcherElement, {
			attributes: true,
			attributeFilter: ['class'],
			childList: true,
			subtree: true
		});

		const resizeObserver = new ResizeObserver(updateHighlight);
		resizeObserver.observe(switcherElement);
		switcherElement.addEventListener('scroll', updateHighlight);
		updateHighlight();

		return () => {
			cancelAnimationFrame(frame);
			mutationObserver.disconnect();
			resizeObserver.disconnect();
			switcherElement.removeEventListener('scroll', updateHighlight);
		};
	});
</script>

<div class="switcher-parent">
	<div
		{id}
		class="switcher {className}"
		{style}
		class:full={fullWidth}
		role={ariaLabel || ariaLabelledBy ? 'group' : undefined}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledBy}
		aria-describedby={describedBy}
		data-invalid={invalid || undefined}
		bind:this={switcherElement}
	>
		<div class="highlight" bind:this={highlightElement} aria-hidden="true"></div>
		{#if children}
			{@render children()}
		{/if}
	</div>
	{#if description}
		<div class="loaf-subtext" id={descriptionId}>{description}</div>
	{/if}
</div>

<style>
	.switcher-parent {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.switcher {
		position: relative;
		display: flex;
		width: auto;
		height: auto;
		flex-direction: row;
		flex-wrap: nowrap;
		scrollbar-width: none;
		overflow-x: scroll;
		max-width: fit-content;
		border-radius: var(--loaf-radius-lg);
	}

	.switcher.full {
		max-width: 100%;
	}

	.switcher :global(button) {
		white-space: nowrap;
	}

	.switcher {
		background: var(--loaf-button-default-background);
		border: var(--loaf-button-stroke) solid 0.0625rem;
		box-shadow: var(--loaf-shadow-md);
		padding: var(--loaf-switcher-padding);
		gap: calc(var(--loaf-switcher-padding) - 0.0938rem);
	}

	.switcher[data-invalid='true'] {
		border-color: var(--loaf-error);
	}

	.switcher :global(button.loaf-active) {
		pointer-events: none;
		background-color: transparent;
		color: var(--loaf-text-on-accent, var(--loaf-text));
	}

	.switcher :global(button) {
		width: 100%;
		/* [base button height] - ([switcher padding] * [padding factor to accommodate for]) */
		height: calc(2.5rem - var(--loaf-switcher-padding) * 2);
		border-radius: var(--loaf-radius-lg);
		border: transparent; /* without this the border will flash black when :active */
		box-shadow: none;
		position: relative;
		z-index: 1;
		background-color: transparent;
		transition:
			filter 0.2s ease,
			border-color 0.2s ease;
	}

	@media (hover: hover) {
		.switcher :global(button.loaf-active:hover) {
			filter: none;
		}

		.switcher :global(button:not(.loaf-active):hover) {
			font-weight: 600;
		}
	}

	.switcher :global(button:active:not(.loaf-active)) {
		border-color: var(--loaf-button-stroke);
	}

	.highlight {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 0;
		border-radius: var(--loaf-radius-lg);
		background-color: var(--loaf-accent);
		pointer-events: none;
		transition:
			transform 0.25s cubic-bezier(0.33, 1, 0.68, 1),
			width 0.25s cubic-bezier(0.33, 1, 0.68, 1),
			height 0.25s cubic-bezier(0.33, 1, 0.68, 1);
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.switcher :global(button.loaf-active) {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
