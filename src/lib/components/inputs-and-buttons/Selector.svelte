<script lang="ts">
	import { tick, untrack, type Component, type ComponentType } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	import FormValue from '../misc/FormValue.svelte';
	import Input from './Input.svelte';
	const field = useField();
	import ChevronDownIcon from '../icons/chevron-down.svelte';
	import CancelIcon from '../icons/cancel-01.svelte';

	interface SelectOption {
		value: string;
		label: string;
		Icon?: Component | ComponentType | null;
	}

	interface Props {
		options?: SelectOption[];
		label?: string;
		disabled?: boolean;
		fullWidth?: boolean;
		searchable?: boolean;
		origin?: 'start' | 'center' | 'end';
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
		searchable = false,
		origin = "start",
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
	let optionsPopup = $state<HTMLDivElement>();
	let optionsMenu = $state<HTMLUListElement>();
	let trigger: HTMLButtonElement;
	let activeIndex = $state(0);
	let query = $state('');
	const filteredOptions = $derived.by(() => {
		const term = searchable ? query.trim().toLowerCase() : '';
		return term ? options.filter((option) => option.label.toLowerCase().includes(term)) : options;
	});
	let popoverOwnerId = $state('');
	let menuInTopLayer = false;
	let closing = $state(false);

	function finalizeClose() {
		// Guard against an already-hidden popover so a stale top-layer flag can't throw.
		if (menuInTopLayer && optionsPopup?.matches(':popover-open')) optionsPopup.hidePopover();
		menuInTopLayer = false;
		isOpen = false;
		closing = false;
	}

	function handlePopupTransitionEnd(event: TransitionEvent) {
		// The exit transition unmounts the popup once it finishes leaving. Guard against
		// bubbled events from children and the second transitioned property.
		if (!closing || event.target !== optionsPopup) return;
		finalizeClose();
	}

	function closeMenu(restoreFocus = false) {
		if (closing || !isOpen) return;
		query = '';
		if (restoreFocus) trigger?.focus();
		// Reduced motion removes the exit timing, so unmount immediately instead of waiting on an animation that never runs.
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			finalizeClose();
			return;
		}
		// The entry animation overrides transform, which stops the exit transition from running and
		// therefore transitionend from firing. A tap during entry would leave the menu stuck in the
		// closing state, so finish the close immediately instead.
		if (optionsPopup?.getAnimations().length) {
			finalizeClose();
			return;
		}
		closing = true;
	}

	async function openMenu(index = options.findIndex((option) => option.value === selected)) {
		if (readonly || disabled || !options.length) return;
		closing = false;
		activeIndex = searchable ? index : Math.max(0, index);
		isOpen = true;
		await tick();
		if (!isOpen) return;
		// A tap landed while the menu was still opening and requested a close; honor it instead of
		// mounting the popup into the closing state, where its exit transition never runs.
		if (closing) {
			finalizeClose();
			return;
		}
		if (disabled || readonly || !options.length) {
			closeMenu();
			return;
		}
		popoverOwnerId = '';
		let owner = selectorWrapper?.closest<HTMLElement>('.popover-container');
		while (owner) {
			popoverOwnerId += `${popoverOwnerId ? ' ' : ''}${owner.id}`;
			owner = owner.parentElement?.closest<HTMLElement>('.popover-container');
		}
		if (typeof optionsPopup?.showPopover === 'function') {
			optionsPopup.showPopover();
			menuInTopLayer = true;
		}
		updateMenuPosition();
		if (searchable) optionsPopup?.querySelector('input')?.focus({ preventScroll: true });
		revealOption(!searchable);
	}

	function revealOption(focus: boolean) {
		const option = optionsMenu?.querySelectorAll<HTMLButtonElement>('[role="option"]')[activeIndex];
		if (!optionsMenu || !option) return;
		if (focus) option.focus({ preventScroll: true });
		const optionTop = option.offsetTop;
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
			revealOption(true);
		} else if (event.key === 'Tab') closeMenu();
	}

	function handleSearchKey(event: KeyboardEvent) {
		if (event.isComposing) return;
		if (event.key === 'Escape' || event.key === 'Tab') return handleKey(event);
		if (!['Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
		event.preventDefault();

		const count = filteredOptions.length;
		if (!count) return;
		const index = activeIndex < count ? activeIndex : -1;
		if (event.key === 'Enter') {
			handleSelection(filteredOptions[Math.max(0, index)].value);
			return;
		}
		if (event.key === 'ArrowUp') activeIndex = index <= 0 ? count - 1 : index - 1;
		else activeIndex = (index + 1) % count;
		revealOption(false);
	}

	async function toggleMenu() {
		if (disabled) return;
		if (isOpen) closeMenu(true);
		else await openMenu();
	}

	function updateMenuPosition() {
		if (!selectorWrapper || !optionsPopup || !optionsMenu) return;

		// On narrow screens the popup becomes a full-width bottom sheet positioned by CSS.
		if (window.matchMedia('(max-width: 37.5rem)').matches) {
			const sheetStyle = optionsPopup.style;
			sheetStyle.position = '';
			sheetStyle.width = '';
			sheetStyle.minWidth = '';
			sheetStyle.maxWidth = '';
			sheetStyle.left = '';
			sheetStyle.top = '';
			sheetStyle.bottom = '';
			sheetStyle.maxHeight = '';
			opensUpward = false;
			return;
		}

		const wrapperRect = selectorWrapper.getBoundingClientRect();
		const viewport = window.visualViewport;
		const viewportHeight = viewport?.height ?? window.innerHeight;
		const viewportTop = viewport?.offsetTop ?? 0;
		const viewportLeft = viewport?.offsetLeft ?? 0;
		const viewportWidth = viewport?.width ?? window.innerWidth;
		const gap = 6;
		const gutter = 8;
		const maxWidth = Math.max(0, viewportWidth - gutter * 2);
		const triggerWidth = Math.min(wrapperRect.width, maxWidth);

		// An explicit alignment lets the popup fit its content, without shrinking below the trigger.
		const popupStyle = optionsPopup.style;
		popupStyle.position = menuInTopLayer ? 'fixed' : '';
		popupStyle.width = origin ? 'max-content' : menuInTopLayer ? `${triggerWidth}px` : '';
		popupStyle.minWidth = origin ? `${triggerWidth}px` : '';
		popupStyle.maxWidth = origin || menuInTopLayer ? `${maxWidth}px` : '';

		const width = origin ? optionsPopup.offsetWidth : triggerWidth;
		let alignedLeft = wrapperRect.left;
		if (origin === 'end') alignedLeft = wrapperRect.right - width;
		if (origin === 'center') alignedLeft += (wrapperRect.width - width) / 2;
		const left = Math.max(
			viewportLeft + gutter,
			Math.min(alignedLeft, viewportLeft + viewportWidth - gutter - width)
		);
		popupStyle.left = menuInTopLayer ? `${left}px` : origin ? `${left - wrapperRect.left}px` : '';

		const spaceBelow = Math.max(0, viewportTop + viewportHeight - wrapperRect.bottom - gap);
		const spaceAbove = Math.max(0, wrapperRect.top - viewportTop - gap);
		const listOverflow = optionsMenu.scrollHeight - optionsMenu.clientHeight;
		const popupBorder = optionsPopup.offsetHeight - optionsPopup.clientHeight;
		const naturalHeight = Math.min(optionsPopup.scrollHeight + popupBorder + listOverflow, 250);

		opensUpward = spaceBelow < naturalHeight && spaceAbove > spaceBelow;
		const availableSpace = opensUpward ? spaceAbove : spaceBelow;
		popupStyle.maxHeight = `${Math.min(250, availableSpace)}px`;
		popupStyle.top = menuInTopLayer ? (opensUpward ? 'auto' : `${wrapperRect.bottom + gap}px`) : '';
		popupStyle.bottom = menuInTopLayer && opensUpward
			? `${Math.max(gutter, document.documentElement.clientHeight - wrapperRect.top + gap)}px`
			: '';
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
		// The popup's size can change after the search or its options are updated.
		void searchable;
		void filteredOptions;
		updateMenuPosition();
	});

	$effect(() => {
		if (!isOpen) return;
		const handleViewportChange = () => {
			updateMenuPosition();
		};
		const dismiss = (event: PointerEvent) => {
			const target = event.target as Node;
			if (!selectorWrapper?.contains(target)) closeMenu();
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

	const currentOption = $derived(options.find((option) => option.value === selected));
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
		class:loaf-disabled={disabled}
		disabled={disabled}
		aria-label={ariaLabel}
		aria-describedby={ariaDescribedBy}
		data-invalid={invalid || undefined}
		aria-haspopup="listbox"
		aria-expanded={isOpen && !closing}
		aria-controls={isOpen ? listboxId : undefined}
		onclick={toggleMenu}
	>
		{#if label}
			<h4 class="selector-title">{label}</h4>
		{/if}
		<div class="value-wrapper">
			<span class="current-value">
				{@render optionIcon(currentOption?.Icon)}
				<span class="current-value__label">{currentOption?.label || 'Select...'}</span>
			</span>
			<span class="selector-chevron" class:open={isOpen && !closing}>
				<ChevronDownIcon aria-hidden="true" />
			</span>
		</div>
	</button>

	<FormValue {name} {required} {disabled} {readonly} focus={() => trigger.focus()}
		value={options.some(option => option.value === selected) ? selected : ''} />

	{#if isOpen}
		<div
			bind:this={optionsPopup}
			popover="manual"
			data-popover-owners={popoverOwnerId || undefined}
			class="options-popup"
			class:options-popup--open-up={opensUpward}
			class:closing={closing}
			// transform-origin has no logical keywords, so map start/end to their physical sides.
			style:--selector-origin-x={origin === 'start' ? 'left' : origin === 'end' ? 'right' : 'center'}
			ontransitionend={handlePopupTransitionEnd}
		>
			<header class="options-sheet-header">
				{#if label}
					<h4 class="options-sheet-title">{label}</h4>
				{/if}
				<button
					type="button"
					class="options-sheet-close"
					aria-label="Close"
					style="padding: 0;"
					onclick={() => closeMenu(true)}
				>
					<CancelIcon aria-hidden="true" />
				</button>
			</header>
			{#if searchable}
				<Input
					type="text"
					role="combobox"
					aria-label="search options"
					aria-autocomplete="list"
					aria-expanded="true"
					aria-controls={listboxId}
					aria-activedescendant={filteredOptions[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
					autocomplete="off"
					placeholder="Search options"
					style="--loaf-control-height: var(--loaf-control-height-sm); --loaf-control-padding-y: var(--loaf-control-padding-y-sm); --loaf-control-padding-x: var(--loaf-control-padding-x-sm); --loaf-surface-secondary: var(--loaf-surface);"
					bind:value={query}
					onValueInput={() => {
						activeIndex = -1;
						if (optionsMenu) optionsMenu.scrollTop = 0;
					}}
					onkeydown={handleSearchKey}
				/>
			{/if}
			<ul
				id={listboxId}
				bind:this={optionsMenu}
				class="options-menu"
				role="listbox"
				aria-label={ariaLabel || label || 'options'}
			>
				{#each filteredOptions as option, index (option.value)}
					<li role="none">
						<button
							type="button"
							class="menu-item"
							class:loaf-active={selected === option.value}
							class:menu-item--highlighted={searchable && index === activeIndex}
							id={searchable ? `${listboxId}-${index}` : undefined}
							role="option"
							tabindex={-1}
							onkeydown={handleKey}
							aria-selected={selected === option.value}
							onclick={() => handleSelection(option.value)}
						>
							{@render optionIcon(option.Icon)}
							{option.label}
						</button>
					</li>
				{/each}
			</ul>
			{#if searchable}
				<p class="options-popup__empty" role="status">{filteredOptions.length ? '' : 'no results'}</p>
			{/if}
		</div>
	{/if}
</div>

{#snippet optionIcon(Icon: SelectOption['Icon'])}
	{#if Icon}
		<span class="selector-icon" aria-hidden="true"><Icon /></span>
	{/if}
{/snippet}

<style>
	.selector-wrapper {
		position: relative;
		display: inline-flex;
		width: fit-content;
		max-width: 100%;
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
		min-inline-size: 0;
		min-block-size: max(2.5rem, var(--loaf-control-height), var(--loaf-touch-target));
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--loaf-spacing-xs) var(--loaf-control-padding-x);
		gap: var(--loaf-control-gap);
		color: var(--loaf-text);
		text-align: start;
	}

	.selector-chevron {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 0;
		transition: transform var(--loaf-duration-exit) var(--loaf-ease-out);
	}

	.selector-chevron :global(svg) {
		display: block;
		flex-shrink: 0;
		width: var(--loaf-icon-size-sm);
		height: var(--loaf-icon-size-sm);
	}

	.selector-chevron.open {
		transform: rotate(180deg);
	}

	.selector-title,
	.current-value__label {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.selector-title {
		flex-shrink: 0;
		font-size: var(--loaf-label-font-size);
		font-weight: var(--loaf-label-font-weight);
		color: var(--loaf-text);
	}

	.current-value {
		display: flex;
		align-items: center;
		gap: var(--loaf-spacing-2xs);
		min-width: 0;
		width: fit-content;
		max-width: 100%;
		padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-sm);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: max(0px, calc(var(--loaf-control-radius) - var(--loaf-spacing-xs)));
		background: var(--loaf-surface);
		font-size: var(--loaf-control-font-size);
		font-weight: var(--loaf-control-font-weight);
	}

	.value-wrapper {
		display: flex;
		align-items: center;
		gap: var(--loaf-spacing-2xs);
		min-width: 0;
		justify-content: flex-end;
	}

	.selector-title + .value-wrapper {
		margin-left: calc(var(--loaf-spacing-md) / 3);
	}

	.selector-icon {
		display: inline-flex;
		flex: none;
	}

	.selector-icon :global(svg) {
		width: var(--loaf-icon-size-sm);
		height: var(--loaf-icon-size-sm);
	}

	.options-popup {
		position: absolute;
		top: calc(100% + 0.375rem);
		left: 0;
		width: 100%;
		box-sizing: border-box;
		max-height: 15.625rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		touch-action: pan-y;
		right: auto;
		bottom: auto;
		margin: 0;
		z-index: 100;
		display: flex;
		transform-origin: var(--selector-origin-x, center) top;
		animation: options-pop-in var(--loaf-duration-enter) var(--loaf-ease-out);
		flex-direction: column;
		background: var(--loaf-surface-secondary);
		border: var(--loaf-border-color) solid var(--loaf-border-width);
		border-radius: var(--loaf-radius-md-lg);
		padding: var(--loaf-control-padding-y) var(--loaf-spacing-sm) ;
		display: flex;
		flex-direction: column;
		box-shadow: var(--loaf-sheen), var(--loaf-elevation-floating);
		gap: var(--loaf-spacing-sm);
	}

	/* Exit: glide back out with the ease-in token and stop intercepting pointer events while it leaves. */
	.options-popup.closing {
		transition: transform var(--loaf-duration-exit) var(--loaf-ease-in),
			opacity var(--loaf-duration-exit) var(--loaf-ease-in);
		transform: scale(0.8);
		opacity: 0;
		pointer-events: none;
	}



	/* The sheet header only exists on mobile; keep it out of the desktop popup entirely. */
	.options-sheet-header {
		display: none;
	}

	.options-sheet-title {
		min-width: 0;
		overflow: hidden;
		font-weight: var(--loaf-label-font-weight);
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--loaf-text);
	}

	.options-sheet-close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-left: auto;
		min-block-size: var(--loaf-touch-target);
		min-inline-size: var(--loaf-touch-target);
		border-radius: 50%;
		color: var(--loaf-text-muted);
		cursor: pointer;
		transition: color var(--loaf-duration-exit) var(--loaf-ease-out),
			background-color var(--loaf-duration-exit) var(--loaf-ease-out);
	}

	.options-sheet-close:hover {
		color: var(--loaf-text);
		background-color: var(--loaf-surface);
	}

	.options-sheet-close:focus-visible {
		outline: var(--loaf-border-width-strong) solid var(--loaf-focus-ring);
		outline-offset: calc(-1 * var(--loaf-focus-offset));
	}

	.options-sheet-close :global(svg) {
		width: var(--loaf-icon-size-md);
		height: var(--loaf-icon-size-md);
	}

	.options-menu {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-2xs);
		list-style: none;
		padding: 0;
		margin: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.options-menu:empty {
		display: none;
	}

	.options-popup__empty {
		margin: 0;
		padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-sm);
		color: var(--loaf-text);
		font-size: var(--loaf-description-font-size);
	}

	.options-popup__empty:empty {
		position: absolute;
		padding: 0;
	}

	@media (pointer: coarse) {
		.options-menu {
			overscroll-behavior-y: contain;
			-webkit-overflow-scrolling: touch;
			touch-action: pan-y;
		}
	}

	.options-popup--open-up {
		top: auto;
		bottom: calc(100% + 0.375rem);
		transform-origin: var(--selector-origin-x, center) bottom;
	}

	.menu-item {
		width: 100%;
		padding-block: var(--loaf-control-padding-y-sm);
		text-align: left;
		justify-content: flex-start;
		min-block-size: max(var(--loaf-control-height-sm), calc(2.75rem - var(--loaf-spacing-xs) * 2));
		border-radius: max(0px, calc(var(--loaf-radius-md-lg) -  var(--loaf-spacing-xs)));
		border: var(--loaf-border-width) solid transparent;
		box-shadow: none;
		overflow-wrap: anywhere;
	}

	.menu-item:active {
	    transform: scale(1);
	}

	.menu-item--highlighted {
		outline: var(--loaf-border-width-strong) solid var(--loaf-focus-ring);
		outline-offset: calc(-1 * var(--loaf-border-width-strong));
	}

	.menu-item:focus-visible {
		outline-offset: calc(-1 * var(--loaf-focus-offset));
	}



	@media (pointer: coarse) {
		.menu-item {
			min-block-size: var(--loaf-touch-target);
		}
	}

	/* Mobile: the menu slides up as a full-width sheet, mirroring the dialog's mobile behavior. */
	@media screen and (max-width: 37.5rem) {
		.options-popup {
			position: fixed;
			inset-inline: 0;
			top: auto;
			bottom: 0;
			width: 100%;
			min-width: 0;
			max-width: 100%;
			max-height: min(25rem, 75dvh);
			margin: 0;
			border-width: var(--loaf-border-width) 0 0;
			border-radius: var(--loaf-overlay-radius) var(--loaf-overlay-radius) 0 0;
			padding: var(--loaf-control-padding-y-lg) var(--loaf-control-padding-x-md) ;

			padding-bottom: max(var(--loaf-spacing-xl), env(safe-area-inset-bottom));
			box-shadow: var(--loaf-sheen), var(--loaf-elevation-overlay);

			animation: options-sheet-in var(--loaf-duration-glide) var(--loaf-ease-fluid);
		}

		.options-popup.closing {
			transition: transform var(--loaf-duration-exit) var(--loaf-ease-in),
				opacity var(--loaf-duration-exit) var(--loaf-ease-in);
			transform: translateY(100%);
			opacity: 0;
		}

		.options-popup--open-up {
			top: auto;
			bottom: 0;
		}

		.options-sheet-header {
			display: flex;
			justify-content: center;
			align-items: center;
			justify-content: center;
			padding-left: var(--loaf-control-padding-x-sm);
			padding-bottom: var(--loaf-control-padding-y-md);
			padding-top: var(--loaf-control-padding-y-md);
		}
	}

	@keyframes options-pop-in {
		from {
			transform: scale(0.8);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes options-sheet-in {
		0% {
			transform: translateY(100%);
			opacity: 0;
		}
		35% {
			opacity: 1;
		}
		100% {
			transform: translateY(0);
			opacity: 1;
		}
	}

</style>
