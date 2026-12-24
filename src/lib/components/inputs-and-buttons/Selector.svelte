<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	import FormValue from '../misc/FormValue.svelte';
	const field = useField();
	import ChevronDownIcon from '../icons/chevron-down.svelte';
	import { scale } from 'svelte/transition';
	import { tick } from 'svelte';

	interface SelectOption {
		value: string;
		label: string;
	}

	interface Props {
		options?: SelectOption[];
		label?: string;
		disabled?: boolean;
		fullWidth?: boolean;
		selected?: string;
		onValueChange?: (value: string) => void;
		id?: string;
		name?: string;
		required?: boolean;
		readonly?: boolean;
		onChange?: (value: string) => void;
		'aria-invalid'?: boolean;
		'aria-label'?: string;
		'aria-describedby'?: string;
		invalid?: boolean;
		class?: string;
		style?: string;
	}

	let {
		options = [],
		label = '',
		disabled = false,
		fullWidth = true,
		selected = $bindable(''),
		onValueChange,
		name, required = field.required, readonly = false,
		onChange,
		id = field.id,
		'aria-label': ariaLabel,
		'aria-describedby': ariaDescribedBy = field.description,
		'aria-invalid': ariaInvalid, invalid = ariaInvalid ?? field.invalid,
		class: className = '',
		style
	}: Props = $props();

	let isOpen = $state(false);
	const uniqueId = $props.id();
	const listboxId = `${uniqueId}-listbox`;
	let opensUpward = $state(false);
	let selectorWrapper = $state<HTMLDivElement>();
	let optionsMenu = $state<HTMLUListElement>();
	let trigger: HTMLButtonElement;
	let activeIndex = $state(0);
	let menuStyle = $state('');
	let menuMaxHeight = $state(250);
	let popoverOwnerId = $state('');
	let menuInTopLayer = false;

	function closeMenu(restoreFocus = false) {
		isOpen = false;
		if (menuInTopLayer) optionsMenu?.hidePopover();
		menuInTopLayer = false;
		if (restoreFocus) trigger?.focus();
	}

	async function openMenu(index = options.findIndex((option) => option.value === selected)) {
		if (readonly || disabled || !options.length) return;
		activeIndex = Math.max(0, index);
		isOpen = true;
		await tick();
		if (disabled) {
			closeMenu();
			return;
		}
		popoverOwnerId = '';
		let owner = selectorWrapper?.closest<HTMLElement>('.popover-container');
		while (owner) {
			popoverOwnerId += `${popoverOwnerId ? ' ' : ''}${owner.id}`;
			owner = owner.parentElement?.closest<HTMLElement>('.popover-container');
		}
		if (typeof optionsMenu?.showPopover === 'function') {
			optionsMenu.showPopover();
			menuInTopLayer = true;
		}
		updateMenuPosition();
		focusOption();
	}

	function focusOption() {
		optionsMenu?.querySelectorAll<HTMLButtonElement>('[role="option"]')[activeIndex]?.focus({
			preventScroll: true
		});
		const option = optionsMenu?.querySelectorAll<HTMLButtonElement>('[role="option"]')[activeIndex];
		if (!optionsMenu || !option) return;
		let optionTop = 0;
		let element: HTMLElement | null = option;
		while (element && element !== optionsMenu) {
			optionTop += element.offsetTop;
			element = element.offsetParent as HTMLElement | null;
		}
		const optionBottom = optionTop + option.offsetHeight;
		if (optionTop < optionsMenu.scrollTop) optionsMenu.scrollTop = optionTop;
		else if (optionBottom > optionsMenu.scrollTop + optionsMenu.clientHeight)
			optionsMenu.scrollTop = optionBottom - optionsMenu.clientHeight;
	}

	function handleKey(event: KeyboardEvent) {
		if (event.key === 'Escape' && isOpen) {
			event.preventDefault();
			event.stopPropagation();
			closeMenu(true);
		} else if (!isOpen && ['Enter', ' '].includes(event.key)) {
			event.preventDefault();
			void openMenu();
		} else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
			event.preventDefault();
			if (!isOpen) {
				void openMenu(
					event.key === 'Home'
						? 0
						: event.key === 'ArrowUp' || event.key === 'End'
							? options.length - 1
							: undefined
				);
				return;
			}
			activeIndex =
				event.key === 'Home'
					? 0
					: event.key === 'End'
						? options.length - 1
						: (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + options.length) %
							options.length;
			focusOption();
		} else if (event.key === 'Tab') closeMenu();
	}

	async function toggleMenu() {
		if (disabled) return;
		if (isOpen) closeMenu(true);
		else await openMenu();
	}

	function updateMenuPosition() {
		if (!selectorWrapper || !trigger) return;

		const wrapperRect = selectorWrapper.getBoundingClientRect();
		const viewport = window.visualViewport;
		const viewportHeight = viewport?.height ?? window.innerHeight;
		const viewportTop = viewport?.offsetTop ?? 0;
		const viewportLeft = viewport?.offsetLeft ?? 0;
		const viewportWidth = viewport?.width ?? window.innerWidth;
		const gap = 6;

		const spaceBelow = Math.max(0, viewportTop + viewportHeight - wrapperRect.bottom - gap);
		const spaceAbove = Math.max(0, wrapperRect.top - viewportTop - gap);
		const naturalHeight = Math.min(optionsMenu?.scrollHeight || options.length * 36 + 12, 250);

		opensUpward = spaceBelow < naturalHeight && spaceAbove > spaceBelow;
		const availableSpace = opensUpward ? spaceAbove : spaceBelow;
		menuMaxHeight = Math.max(0, Math.min(250, availableSpace));

		const left = Math.max(
			viewportLeft + 8,
			Math.min(wrapperRect.left, viewportLeft + viewportWidth - wrapperRect.width - 8)
		);
		const width = Math.min(wrapperRect.width, viewportWidth - 16);

		if (menuInTopLayer) {
			const vertical = opensUpward
				? `bottom: ${Math.max(8, document.documentElement.clientHeight - wrapperRect.top + gap)}px;`
				: `top: ${wrapperRect.bottom + gap}px;`;

			menuStyle = `position: fixed; inset: auto; left: ${left}px; width: ${width}px; max-width: calc(100vw - 1rem); max-height: ${menuMaxHeight}px; ${vertical}`;
		} else {
			menuStyle = `max-height: ${menuMaxHeight}px;`;
		}
	}

	function handleSelection(value: string) {
		if (!isOpen || disabled || !options.some((option) => option.value === value)) {
			if (disabled) closeMenu();
			return;
		}
		if (readonly || value === selected) return closeMenu(true);
		selected = value;
		closeMenu(true);
		(onChange ?? onValueChange)?.(value);
	}

	$effect(() => {
		if (readonly || !options.length) closeMenu();
		if (disabled && isOpen) closeMenu();
	});

	$effect(() => {
		if (!isOpen) return;

		const handleViewportChange = () => {
			updateMenuPosition();
		};
		const dismiss = (event: PointerEvent) => {
			const target = event.target as Node;
			if (!selectorWrapper?.contains(target) && !optionsMenu?.contains(target)) closeMenu();
		};
		document.addEventListener('pointerdown', dismiss);
		window.addEventListener('resize', handleViewportChange);
		window.addEventListener('scroll', handleViewportChange, true);
		window.visualViewport?.addEventListener('resize', handleViewportChange);
		window.visualViewport?.addEventListener('scroll', handleViewportChange);

		return () => {
			document.removeEventListener('pointerdown', dismiss);
			window.removeEventListener('resize', handleViewportChange);
			window.removeEventListener('scroll', handleViewportChange, true);
			window.visualViewport?.removeEventListener('resize', handleViewportChange);
			window.visualViewport?.removeEventListener('scroll', handleViewportChange);
		};
	});

	let currentLabel = $derived(options.find((opt) => opt.value === selected)?.label || 'Select...');
	const initial = untrack(() => selected);
</script>

<div bind:this={selectorWrapper} class="selector-wrapper {className}" class:full={fullWidth} {style}>
	<button
		bind:this={trigger}
		use:resetWithForm={() => { selected = initial; closeMenu(); }}
		aria-invalid={invalid}
		aria-disabled={readonly || undefined}
		aria-labelledby={ariaLabel ? undefined : field.labelId}
		onkeydown={handleKey}
		{id}
		type="button"
		class="selector-button"
		class:locked={disabled}
		disabled={disabled}
		aria-label={ariaLabel}
		aria-describedby={ariaDescribedBy}
		data-invalid={invalid || undefined}
		aria-haspopup="listbox"
		aria-expanded={isOpen}
		aria-controls={isOpen ? listboxId : undefined}
		onclick={toggleMenu}
	>
		{#if label}
			<h4 class="selector-title">{label}</h4>
		{/if}
		<div class="value-wrapper">
			<span class="current-value">{currentLabel}</span>
			<span class="selector-chevron" class:open={isOpen}>
				<ChevronDownIcon width="1rem" height="1rem" aria-hidden="true" />
			</span>
		</div>
	</button>

	<FormValue {name} {required} {disabled} {readonly} focus={() => trigger.focus()}
		value={options.some(option => option.value === selected) ? selected : ''} />

	{#if isOpen}
		<ul
			id={listboxId}
			bind:this={optionsMenu}
			popover="manual"
			data-popover-owners={popoverOwnerId || undefined}
			class={opensUpward ? 'options-menu options-menu--open-up' : 'options-menu'}
			style={menuStyle}
			role="listbox"
			aria-label={ariaLabel || label || 'options'}
			transition:scale={{ duration: 160, start: 0.96 }}
		>
			{#each options as option (option.value)}
				<li role="none">
					<button
						type="button"
						class="menu-item"
						role="option"
						tabindex={-1}
						onkeydown={handleKey}
						aria-selected={selected === option.value}
						onclick={() => handleSelection(option.value)}
					>
						{option.label}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.selector-wrapper {
		position: relative;
		display: inline-flex;
		width: fit-content;
		max-width: 100%;
	}

	.selector-button,
	.options-menu {
		background: var(--loaf-button-default-background);
		border: var(--loaf-button-stroke) solid 0.0625rem;
		border-radius: var(--loaf-radius-md);
		padding: var(--loaf-switcher-padding);
	}

	.selector-button:active {
		transform: none;
	}

	.selector-button[data-invalid='true'] {
		border-color: var(--loaf-error);
	}

	.selector-wrapper.full {
		width: 100%;
	}

	.selector-button {
		width: 100%;
		min-width: 0;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: calc(var(--loaf-switcher-padding) * 2) 16px;
		gap: calc(var(--loaf-switcher-padding) * 2);
		color: var(--loaf-text);
		text-align: start;
	}

	.selector-chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 0;
		transition: transform 0.2s ease;
	}

	.selector-chevron :global(svg) {
		display: block;
		flex-shrink: 0;
	}

	.selector-chevron.open {
		transform: rotate(180deg);
	}

	.selector-title,
	.current-value {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.selector-title {
		flex-shrink: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--loaf-text);
	}

	.current-value {
		width: fit-content;
		max-width: 100%;
		padding: 0.25rem 0.5625rem;
		border: 0.0625rem solid var(--loaf-button-stroke);
		border-radius: calc(var(--loaf-radius-md) - var(--loaf-switcher-padding));
		background: var(--loaf-surface);
		font-size: 0.95rem;
		font-weight: 500;
	}

	.value-wrapper {
		display: flex;
		align-items: center;
		gap: calc(var(--loaf-switcher-padding) / 2);
		min-width: 0;
		justify-content: flex-end;
	}

	.selector-title + .value-wrapper {
		margin-left: calc(var(--loaf-spacing-md) / 3);
	}

	.options-menu {
		position: absolute;
		top: calc(100% + 0.375rem);
		left: 0;
		width: 100%;
		box-sizing: border-box;
		max-height: 15.625rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		touch-action: pan-y;
		list-style: none;
		margin: 0;
		z-index: 100;
		display: flex;
		transform-origin: top center;
		flex-direction: column;
		gap: calc(var(--loaf-switcher-padding) - 0.0938rem);
	}

	.options-menu:popover-open {
		margin: 0;
	}

	@media (pointer: coarse) {
		.options-menu {
			overscroll-behavior-y: contain;
			-webkit-overflow-scrolling: touch;
			touch-action: pan-y;
		}
	}

	.options-menu--open-up {
		top: auto;
		bottom: calc(100% + 0.375rem);
		transform-origin: bottom center;
	}

	.menu-item {
		width: 100%;
		text-align: left;
		justify-content: flex-start;
		height: calc(2.5rem - var(--loaf-switcher-padding) * 2);
		border-radius: calc(var(--loaf-radius-md) - var(--loaf-switcher-padding));
		border: 0.0625rem solid transparent;
		box-shadow: none;
	}

	@media (hover: hover) {
		.menu-item:hover {
			color: var(--loaf-text);
		}
	}
	.menu-item[aria-selected='true'] {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.menu-item[aria-selected='true'] {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
