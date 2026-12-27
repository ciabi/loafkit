<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	import FormValue from '../misc/FormValue.svelte';
	const field = useField();
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';

	let {
		options, selected = $bindable(''), disabled = false,
		children,
		fullWidth = false,
		description = '',
		name, required = field.required, readonly = false,
		onChange,
		id = field.id,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		'aria-describedby': ariaDescribedBy = field.description,
		'aria-invalid': ariaInvalid, invalid = ariaInvalid ?? field.invalid,
		class: className = '',
		style
	}: {
		options?: { label: string; value: string; disabled?: boolean }[];
		selected?: string;
		disabled?: boolean;
		children?: Snippet;
		fullWidth?: boolean;
		description?: string;
		id?: string;
		name?: string;
		required?: boolean;
		readonly?: boolean;
		onChange?: (value: string) => void;
		'aria-invalid'?: boolean;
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
	const enabled = $derived(options?.filter(option => !option.disabled) ?? []);
	const active = $derived(enabled.find(option => option.value === selected));
	const tabStop = $derived(active ?? enabled[0]);

	function choose(value: string) {
		if (disabled || readonly || value === selected || !enabled.some(option => option.value === value)) return;
		selected = value;
		onChange?.(value);
	}

	function navigate(event: KeyboardEvent, value: string) {
		if (disabled || readonly || !enabled.length) return;
		const index = enabled.findIndex(option => option.value === value);
		if (index < 0) return;
		let next: number;
		switch (event.key) {
			case 'Home': next = 0; break;
			case 'End': next = enabled.length - 1; break;
			case 'ArrowRight': case 'ArrowDown': next = (index + 1) % enabled.length; break;
			case 'ArrowLeft': case 'ArrowUp': next = (index + enabled.length - 1) % enabled.length; break;
			default: return;
		}
		event.preventDefault();
		choose(enabled[next].value);
		switcherElement.querySelectorAll<HTMLButtonElement>('[role=radio]:enabled')[next]?.focus();
	}

	const initial = untrack(() => selected);
</script>

<div class="switcher-parent">
	<div
		{id}
		class="switcher {className}"
		{style}
		class:full={fullWidth}
		use:resetWithForm={() => { if (options) selected = initial; }}
		aria-required={options ? required : undefined}
		aria-readonly={options ? readonly : undefined}
		aria-invalid={invalid}
		role={options ? 'radiogroup' : ariaLabel || ariaLabelledBy ? 'group' : undefined}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledBy ?? (ariaLabel ? undefined : field.labelId)}
		aria-describedby={describedBy}
		data-invalid={invalid || undefined}
		bind:this={switcherElement}
	>
		<div class="highlight" hidden bind:this={highlightElement} aria-hidden="true"></div>
		{#if options}
			{#each options as option (option.value)}
				<button type="button" role="radio" class="loaf-button"
					class:loaf-active={option === active}
					aria-checked={option === active}
					tabindex={option === tabStop ? 0 : -1}
					disabled={disabled || option.disabled}
					onkeydown={(event) => navigate(event, option.value)}
					onclick={() => choose(option.value)}>{option.label}</button>
			{/each}
			<FormValue {name} {required} {readonly} {disabled} value={active?.value ?? ''}
				focus={() => switcherElement.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus()} />
		{:else if children}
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
		gap: var(--loaf-gap-inline);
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

		background: var(--loaf-surface-secondary);
		border: var(--loaf-border-color) solid var(--loaf-border-width);
		box-shadow: var(--loaf-shadow-md);
		padding: var(--loaf-switcher-padding);
		gap: var(--loaf-spacing-2xs);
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
		/* Keep the inner segments compact on fine pointers. */
		padding-block: var(--loaf-control-padding-y-sm);
		min-block-size: max(var(--loaf-control-height-sm), calc(2.5rem - var(--loaf-switcher-padding) * 2));
		border-radius: var(--loaf-radius-lg);
		border: transparent; /* without this the border will flash black when :active */
		box-shadow: none;
		position: relative;
		z-index: 1;
		background-color: transparent;
	}

	.switcher :global(button:not(.loaf-active)) {
		/* Use the native fill/filter switch so overlays never stack with filters. */
		--_loaf-native-button-background: transparent;
		--_loaf-native-button-hover-color: var(--loaf-hover-overlay);
		--_loaf-native-button-pressed-color: var(--loaf-press-overlay);
		background-color: var(--_loaf-native-button-state, transparent);
	}

	.switcher :global(button:focus-visible) {
		outline-offset: calc(-1 * var(--loaf-focus-offset));
	}

	.switcher :global(button.loaf-active:focus-visible) {
		outline-color: currentColor;
	}

	@media (pointer: coarse) {
		.switcher :global(button) {
			min-block-size: var(--loaf-touch-target);
		}
	}

	@media (hover: hover) {
		.switcher :global(button.loaf-active:hover) {
			filter: none;
		}

		.switcher :global(button:not(.loaf-active):hover) {
			font-weight: var(--loaf-font-weight-semibold);
		}
	}

	.switcher :global(button:active:not(.loaf-active)) {
		border-color: var(--loaf-border-color);
	}

	.highlight[hidden] ~ :global(button.loaf-active) {
		background-color: var(--loaf-accent);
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
			transform var(--loaf-duration-enter) var(--loaf-ease-out),
			width var(--loaf-duration-enter) var(--loaf-ease-out),
			height var(--loaf-duration-enter) var(--loaf-ease-out);
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.switcher :global(button.loaf-active) {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
