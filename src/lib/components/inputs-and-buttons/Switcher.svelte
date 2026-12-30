<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	import FormValue from '../misc/FormValue.svelte';
	import SwitcherItem from './SwitcherItem.svelte';
	import { provideSwitcher } from './switcher-context.js';

	const field = useField();

	let {
		options, selected = $bindable(''), disabled = false,
		items, children,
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
		items?: Snippet;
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

	const managed = $derived(options !== undefined || items !== undefined);
	let itemValues = $state<string[]>();
	const enabled = $derived(options?.filter(option => !option.disabled).map(option => option.value) ?? itemValues ?? []);
	const active = $derived(!options && items && !itemValues ? selected || undefined : enabled.find(value => value === selected));
	const tabStop = $derived(active ?? enabled[0]);

	provideSwitcher({
		get selected() { return selected; },
		get disabled() { return disabled; },
		get tabStop() { return tabStop; },
		choose,
		navigate
	});

	onMount(() => {
		let frame = 0;

		const updateHighlight = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const activeButton = switcherElement.querySelector(managed ? ':scope > button.loaf-active' : 'button.loaf-active');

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

		const resizeObserver = new ResizeObserver(updateHighlight);
		const observedButtons = new Set<HTMLButtonElement>();
		resizeObserver.observe(switcherElement);

		function syncItems() {
			const buttons = Array.from(switcherElement.querySelectorAll<HTMLButtonElement>(':scope > button'));
			for (const button of observedButtons) {
				if (buttons.includes(button)) continue;
				resizeObserver.unobserve(button);
				observedButtons.delete(button);
			}
			for (const button of buttons) {
				if (observedButtons.has(button)) continue;
				resizeObserver.observe(button);
				observedButtons.add(button);
			}
			if (!options && items) {
				const values = buttons.filter(button => button.matches('[data-switcher-item]:not([data-switcher-disabled])')).map(button => button.value);
				if (!itemValues || values.length !== itemValues.length || values.some((value, index) => value !== itemValues?.[index])) {
					itemValues = values;
				}
			}
			updateHighlight();
		}

		const mutationObserver = new MutationObserver(syncItems);
		mutationObserver.observe(switcherElement, {
			attributes: true,
			attributeFilter: ['class', 'value', 'data-switcher-disabled'],
			childList: true,
			subtree: true
		});
		switcherElement.addEventListener('scroll', updateHighlight);
		syncItems();

		return () => {
			cancelAnimationFrame(frame);
			mutationObserver.disconnect();
			resizeObserver.disconnect();
			switcherElement.removeEventListener('scroll', updateHighlight);
		};
	});

	function choose(value: string) {
		if (disabled || readonly || value === selected || !enabled.includes(value)) return;
		selected = value;
		onChange?.(value);
	}

	function navigate(event: KeyboardEvent, value: string) {
		if (disabled || readonly || !enabled.length) return;
		const index = enabled.indexOf(value);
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
		choose(enabled[next]);
		switcherElement.querySelectorAll<HTMLButtonElement>(':scope > [data-switcher-item]:enabled')[next]?.focus();
	}

	const initial = untrack(() => selected);
</script>

<div class="switcher-parent">
	<div
		{id}
		class="switcher {className}"
		{style}
		class:full={fullWidth}
		class:loaf-disabled={disabled}
		use:resetWithForm={() => { if (managed) selected = initial; }}
		aria-required={managed ? required : undefined}
		aria-readonly={managed ? readonly : undefined}
		aria-invalid={invalid}
		role={managed ? 'radiogroup' : ariaLabel || ariaLabelledBy ? 'group' : undefined}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledBy ?? (ariaLabel ? undefined : field.labelId)}
		aria-describedby={describedBy}
		data-invalid={invalid || undefined}
		bind:this={switcherElement}
	>
		<div class="highlight" hidden bind:this={highlightElement} aria-hidden="true"></div>
		{#if options}
			{#each options as option (option.value)}
				<SwitcherItem value={option.value} disabled={option.disabled}>{option.label}</SwitcherItem>
			{/each}
		{:else if items}
			{@render items()}
		{:else if children}
			{@render children()}
		{/if}
		{#if managed}
			<FormValue {name} {required} {readonly} {disabled} value={active ?? ''}
				focus={() => switcherElement.querySelector<HTMLButtonElement>(':scope > [data-switcher-item][tabindex="0"]')?.focus()} />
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

	:where(.switcher) :global(:is(button, .loaf-button):where(button.loaf-active)) {
		pointer-events: none;
		background-color: transparent;
		color: var(--loaf-text-on-accent, var(--loaf-text));
	}

	:where(.switcher) :global(:is(button, .loaf-button):where(button)) {
		width: 100%;
		white-space: nowrap;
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



	:where(.switcher) :global(:is(button, .loaf-button):where(button:focus-visible)) {
		outline-offset: calc(-1 * var(--loaf-focus-offset));
	}

	:where(.switcher) :global(:is(button, .loaf-button):where(button.loaf-active:focus-visible)) {
		outline-color: currentColor;
	}

	@media (pointer: coarse) {
		:where(.switcher) :global(:is(button, .loaf-button):where(button)) {
			min-block-size: var(--loaf-touch-target);
		}
	}

	@media (hover: hover) {
		:where(.switcher) :global(:is(button, .loaf-button):where(button.loaf-active:hover)) {
			filter: none;
		}

		:where(.switcher) :global(:is(button, .loaf-button):where(button:not(.loaf-active):hover)) {
			font-weight: var(--loaf-font-weight-semibold);
		}
	}

	:where(.switcher) :global(:is(button, .loaf-button):where(button:active:not(.loaf-active))) {
		border-color: var(--loaf-border-color);
	}

	:where(.highlight[hidden]) ~ :global(:is(button, .loaf-button):where(button.loaf-active)) {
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
		:where(.switcher) :global(:is(button, .loaf-button):where(button.loaf-active)) {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
