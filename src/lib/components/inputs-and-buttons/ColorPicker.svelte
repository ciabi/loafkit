<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	const field = useField();
	import { onDestroy, onMount, tick } from 'svelte';
	import type { ColorChannel, ColorFormat, RGBColor } from './color';
	import {
		colorChannels,
		colorFromChannels,
		hsbToRgb,
		parseHexColor,
		rgbToHsb,
		rgbToHex
	} from './color';
	import Popover from '../misc/Popover.svelte';
	import { createToast } from '../../state/toasts.js';
	import Input from './Input.svelte';
	import Selector from './Selector.svelte';
	import Slider from './Slider.svelte';
	import CopyIcon from '../icons/copy-01.svelte';
	import PipetteIcon from '../icons/pipette.svelte';

	interface Props {
		value?: string;
		name?: string;
		id?: string;
		'aria-label'?: string;
		'aria-describedby'?: string;
		disabled?: boolean;
		required?: boolean;
		invalid?: boolean;
		class?: string;
		style?: string;
		readonly?: boolean;
		'aria-invalid'?: boolean;
		onChange?: (value: string) => void;
		onValueChange?: (value: string) => void;
	}

	let {
		value = $bindable('#4273FA'),
		name,
		id = field.id, readonly = false, onChange,
		'aria-label': ariaLabel,
		'aria-describedby': ariaDescribedBy = field.description,
		disabled = false,
		required = field.required,
		'aria-invalid': ariaInvalid, invalid = ariaInvalid ?? field.invalid,
		class: className = '',
		style,
		onValueChange
	}: Props = $props();

	const initial = untrack(() => value);
	let start: string | undefined;

	function finishChange() {
		const previous = start;
		start = undefined;
		if (!readonly && !disabled && previous !== undefined && previous !== currentValue && value === currentValue) {
			(onChange ?? onValueChange)?.(currentValue);
		}
	}

	function cancelChange() {
		pointerId = null;
		if (start !== undefined && value === currentValue) value = start;
		start = undefined;
	}

	const generatedId = $props.id();
	const triggerId = $derived(id ?? `color-picker-${generatedId}`);
	const dialogId = $derived(`${triggerId}__popover`);
	const formats: { value: ColorFormat; label: string }[] = [
		{ value: 'hsb', label: 'HSV' },
		{ value: 'hsl', label: 'HSL' },
		{ value: 'rgb', label: 'RGB' },
		{ value: 'cmyk', label: 'CMYK' },
		{ value: 'lab', label: 'LAB' }
	];
	const modes = [{ value: 'picker', label: 'Picker' }, ...formats];
	let expanded = $state(false);
	let currentValue = $state(parseHexColor(value) ? rgbToHex(parseHexColor(value)!) : '#4273FA');
	let hexDraft = $state(parseHexColor(value) ? rgbToHex(parseHexColor(value)!) : '#4273FA');
	let hexError = $state('');
	let channels = $state<ColorChannel[]>([]);
	let channelDrafts = $state<string[]>([]);
	let channelError = $state('');
	let format = $state<'picker' | ColorFormat>('picker');
	let status = $state('');
	let panelStyle = $state('');
	let eyeDropperAvailable = $state(false);
	let sampleRequest = 0;
	let trigger: HTMLButtonElement;
	let pointerId: number | null = null;
	let statusTimer: ReturnType<typeof setTimeout> | undefined;
	let copySuccess = $state(false);
	let copyFeedbackTimer: ReturnType<typeof setTimeout> | undefined;
	const currentRgb = $derived(parseHexColor(currentValue)!);
	const [hue, saturation, brightness] = $derived(rgbToHsb(currentRgb));

	function refreshChannelDrafts(color: RGBColor, nextFormat: 'picker' | ColorFormat = format) {
		if (nextFormat === 'picker' || nextFormat === 'hex') {
			channels = [];
			channelDrafts = [];
			return;
		}
		channels = colorChannels(nextFormat, color);
		channelDrafts = channels.map((channel) => String(channel.value));
	}

	function resetDrafts() {
		hexDraft = currentValue;
		hexError = '';
		channelError = '';
		refreshChannelDrafts(currentRgb);
		status = '';
	}

	function updateValue(color: RGBColor, preserveHexDraft = false, preserveChannelDrafts = false) {
		if (disabled) return;
		if (readonly || !expanded) return;
		start ??= currentValue;
		currentValue = rgbToHex(color);
		value = currentValue;
		
		if (!preserveHexDraft) {
			hexDraft = currentValue;
			hexError = '';
		}
		if (!preserveChannelDrafts) {
			channelError = '';
		refreshChannelDrafts(color);
		} else if (format !== 'picker' && format !== 'hex') {
			channels = colorChannels(format, color);
		}
		status = '';
	}

	$effect(() => {
		if (value !== currentValue) start = undefined;
		const parsed = parseHexColor(value);
		if (parsed) {
			const normalized = rgbToHex(parsed);
			if (normalized !== currentValue) {
				currentValue = normalized;
				resetDrafts();
			}
		}
	});

	$effect(() => {
		if (readonly && expanded) closePicker(false);
		if (disabled && expanded) closePicker(false);
	});

	$effect(() => {
		if (!expanded || typeof window === 'undefined') return;
		const reposition = () => positionPanel();
		const panel = trigger?.ownerDocument.getElementById(dialogId);
		const resizeObserver = new ResizeObserver(reposition);
		if (panel) resizeObserver.observe(panel);
		window.addEventListener('resize', reposition);
		window.addEventListener('scroll', reposition, true);
		return () => {
			resizeObserver.disconnect();
			window.removeEventListener('resize', reposition);
			window.removeEventListener('scroll', reposition, true);
		};
	});

	onMount(() => {
		eyeDropperAvailable =
			typeof window !== 'undefined' &&
			window.isSecureContext &&
			typeof (window as EyeDropperWindow).EyeDropper === 'function';
	});
	onDestroy(() => {
		if (statusTimer) clearTimeout(statusTimer);
		if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer);
	});

	type EyeDropperWindow = Window & {
		EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
	};

	function positionPanel() {
		if (typeof window === 'undefined' || !trigger) return;
		const panel = trigger.ownerDocument.getElementById(dialogId);
		if (!panel) return;
		// On narrow screens the panel becomes a full-width bottom sheet positioned by CSS.
		if (window.matchMedia('(max-width: 37.5rem)').matches) {
			panelStyle = '';
			return;
		}
		const margin = 8;
		const width = Math.max(1, Math.min(280, window.innerWidth - margin * 2));
		const rect = trigger.getBoundingClientRect();
		const panelHeight = panel.offsetHeight;
		const left = Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin));
		const below = rect.bottom + margin;
		const top = below + panelHeight <= window.innerHeight - margin
			? below
			: Math.max(margin, rect.top - panelHeight - margin);
		panelStyle = `position: fixed; inset: auto; left: ${left}px; top: ${top}px; width: ${width}px; max-width: calc(100vw - 1rem); max-height: calc(100dvh - 1rem); overflow-y: auto; transform-origin: ${top < rect.top ? 'bottom' : 'top'} left;`;
	}

	async function togglePicker() {
		if (disabled) return;
		if (readonly) return;
		if (expanded) {
			closePicker(false);
			return;
		}
		resetDrafts();
		expanded = true;
		await tick();
		positionPanel();
		trigger?.ownerDocument.getElementById(`${triggerId}-hex`)?.focus({ preventScroll: true });
	}

	function closePicker(restoreFocus = true) {
		cancelChange();
		sampleRequest++;
		expanded = false;
		if (restoreFocus) void tick().then(() => trigger?.focus({ preventScroll: true }));
	}

	function changeFormat(next: string) {
		format = next as 'picker' | ColorFormat;
		channelError = '';
		refreshChannelDrafts(currentRgb, format === 'picker' ? 'hex' : format);
	}

	function editHex(next: string) {
		hexDraft = next;
		const parsed = parseHexColor(next);
		if (parsed) {
			hexError = '';
			updateValue(parsed, true);
		} else {
			hexError = next.trim() ? 'Enter six hexadecimal digits, with or without #.' : 'Enter a six-digit hex color.';
		}
	}

	function finishHexEdit() {
		const parsed = parseHexColor(hexDraft);
		if (!parsed) return;
		hexDraft = rgbToHex(parsed);
		hexError = '';
	}

	function editChannel(index: number, next: string) {
		channelDrafts[index] = next;
		const values = channelDrafts.map((draft) => draft.trim() === '' ? Number.NaN : Number(draft));
		if (values.some((entry) => !Number.isFinite(entry))) {
			channelError = 'Finish each value to update the color.';
			return;
		}
		const nextColor = colorFromChannels(format as Exclude<ColorFormat, 'hex'>, values);
		if (!nextColor) {
			channelError = 'One or more values are outside the range shown.';
			return;
		}
		channelError = '';
		updateValue(nextColor, false, true);
		channels = channels.map((channel, channelIndex) => ({ ...channel, value: values[channelIndex] }));
	}

	function channelBackground(channelIndex: number) {
		const values = channels.map((channel) => channel.value);
		const channel = channels[channelIndex];
		if (!channel) return 'var(--loaf-accent)';
		const startValues = [...values];
		const endValues = [...values];
		startValues[channelIndex] = channel.min;
		endValues[channelIndex] = channel.max;
		const start = colorFromChannels(format as Exclude<ColorFormat, 'hex'>, startValues);
		const end = colorFromChannels(format as Exclude<ColorFormat, 'hex'>, endValues);
		return start && end ? `linear-gradient(to right, ${rgbToHex(start)}, ${rgbToHex(end)})` : 'var(--loaf-accent)';
	}

	function adjustPlane(sat: number, bright: number) {
		const [currentHue] = rgbToHsb(currentRgb);
		updateValue(hsbToRgb(currentHue, Math.max(0, Math.min(100, sat)), Math.max(0, Math.min(100, bright))));
	}

	function setFromPointer(event: PointerEvent) {
		const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
		if (!bounds.width || !bounds.height) return;
		const sat = ((event.clientX - bounds.left) / bounds.width) * 100;
		const bright = (1 - (event.clientY - bounds.top) / bounds.height) * 100;
		adjustPlane(sat, bright);
	}

	function handlePlaneKey(event: KeyboardEvent) {
		const amount = event.shiftKey ? 5 : 1;
		let nextSaturation = saturation;
		let nextBrightness = brightness;
		switch (event.key) {
			case 'ArrowLeft': nextSaturation -= amount; break;
			case 'ArrowRight': nextSaturation += amount; break;
			case 'ArrowDown': nextBrightness -= amount; break;
			case 'ArrowUp': nextBrightness += amount; break;
			case 'Home': nextSaturation = 0; break;
			case 'End': nextSaturation = 100; break;
			default: return;
		}
		event.preventDefault();
		adjustPlane(nextSaturation, nextBrightness);
		finishChange();
	}

	function setStatus(message: string) {
		if (statusTimer) clearTimeout(statusTimer);
		status = message;
		statusTimer = setTimeout(() => (status = ''), 4000);
	}

	async function copyColor() {
		try {
			if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.');
			await navigator.clipboard.writeText(currentValue);
			if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer);
			const play = () => {
				copySuccess = true;
				copyFeedbackTimer = setTimeout(() => (copySuccess = false), 700);
			};
			if (copySuccess) {
				copySuccess = false;
				requestAnimationFrame(play);
			} else {
				play();
			}
			createToast(`${currentValue} copied.`, { type: 'success', duration: 2000, id: 'color-copy' });
		} catch {
			copySuccess = false;
			createToast('could not copy the color. select the hex value and copy it yourself.', { type: 'error', duration: Infinity, id: 'color-copy' });
		}
	}

	async function sampleScreenColor() {
		const request = ++sampleRequest;
		if (!eyeDropperAvailable) {
			setStatus('Screen color picking is unavailable in this browser.');
			return;
		}
		try {
			const EyeDropper = (window as EyeDropperWindow).EyeDropper;
			if (!EyeDropper) {
				setStatus('Screen color picking is unavailable in this browser.');
				return;
			}
			const picker = new EyeDropper();
			const result = await picker.open();
			if (disabled || !expanded || request !== sampleRequest) return;
			const parsed = parseHexColor(result.sRGBHex);
			if (parsed) { updateValue(parsed); finishChange(); }
			setStatus(parsed ? `${rgbToHex(parsed)} selected from the screen.` : 'The screen color was not a six-digit sRGB color.');
		} catch (error) {
			if (disabled || !expanded || request !== sampleRequest) return;
			setStatus(error instanceof DOMException && error.name === 'AbortError'
				? 'Screen color picking canceled.'
				: 'Could not sample a screen color.');
		}
	}
</script>

<div class="color-picker {className}" class:color-picker--invalid={invalid} {style}>
	<button
		bind:this={trigger}
		id={triggerId}
		type="button"
		class="color-picker__trigger loaf-button"
		class:loaf-disabled={disabled}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabel ? undefined : field.labelId}
		aria-invalid={invalid}
		aria-disabled={readonly || undefined}
		use:resetWithForm={() => { closePicker(false); value = initial; resetDrafts(); }}
		aria-describedby={ariaDescribedBy}
		aria-haspopup="dialog"
		aria-expanded={expanded}
		aria-controls={dialogId}
		{disabled}
		onclick={togglePicker}
	>
		<span class="color-picker__swatch" style:background-color={currentValue} aria-hidden="true"></span>
		<span class="color-picker__trigger-value">{currentValue}</span>
	</button>
	{#if name || required}
		<input
			class="color-picker__form-value"
			type="text"
			{name}
			value={parseHexColor(value) ? currentValue : ''}
			required={required} {readonly} defaultValue={parseHexColor(initial) ? rgbToHex(parseHexColor(initial)!) : ''}
			disabled={disabled}
			tabindex="-1"
			aria-label={ariaLabel ?? 'Choose color'}
			aria-invalid={invalid || undefined}
			autocomplete="off"
			oninvalid={(event) => {
				event.preventDefault();
				trigger?.focus({ preventScroll: true });
			}}
		/>
	{/if}
	<Popover
		id={triggerId}
		{expanded}
		class="color-picker__popover"
		style={panelStyle}
		onDismiss={() => closePicker(false)}
	>
		<div class="color-picker__dialog" role="dialog" aria-label={ariaLabel ?? 'Choose a color'}>
			{#if format === 'picker'}
			<div class="color-picker__plane-wrap">
				<!-- The two-dimensional plane handles pointer and arrow-key movement as one control. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<div
					class="color-picker__plane"
					role="group"
					aria-label="Saturation and brightness"
					aria-describedby={`${triggerId}-plane-help`}
					tabindex="0"
					style:--picker-hue={`hsl(${hue} 100% 50%)`}
					onpointerdown={(event) => {
						pointerId = event.pointerId;
						event.currentTarget.setPointerCapture(event.pointerId);
						setFromPointer(event);
					}}
					onpointermove={(event) => {
						if (event.pointerId === pointerId) setFromPointer(event);
					}}
					onpointerup={(event) => {
						if (event.pointerId === pointerId) { pointerId = null; finishChange(); }
					}}
					onpointercancel={cancelChange}
					onkeydown={handlePlaneKey}
				>
					<span
						class="color-picker__plane-cursor"
						style:left={`${saturation}%`}
						style:top={`${100 - brightness}%`}
						aria-hidden="true"
					></span>
					<span class="sr-only">{Math.round(saturation)}% saturation, {Math.round(brightness)}% brightness.</span>
				</div>
				<p id={`${triggerId}-plane-help`} class="sr-only">
					Use arrow keys to adjust saturation and brightness. Hold Shift to move faster.
				</p>
			</div>
			{/if}
			{#if format === 'picker'}
			<div class="color-picker__hue">
				<Slider
					onChange={finishChange}
					onpointercancel={cancelChange}
					id={`${triggerId}-hue`}
					aria-label="Hue"
					min={0}
					max={359}
					step={1}
					background="linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
					value={hue}
					oninput={(event) => updateValue(hsbToRgb(Number(event.currentTarget.value), saturation, brightness))}
				/>
			</div>
			{/if}
			<div class="color-picker__values">
				{#if format === 'picker'}
				<label class="color-picker__hex" for={`${triggerId}-hex`}>HEX
					<span id={`${triggerId}-hex-help`} class="sr-only">Enter six hexadecimal digits, with or without #.</span>
					<Input
						class="color-picker__hex-control"
						style=""
						id={`${triggerId}-hex`}
						type="text"
						bind:value={hexDraft}
						spellcheck={false}
						autocomplete="off"
						maxLength={7}
						aria-invalid={!!hexError}
						aria-describedby={`${triggerId}-hex-help ${hexError ? `${triggerId}-hex-error` : ''}`}
						onValueInput={(event: Event) => editHex((event.currentTarget as HTMLInputElement).value)}
						onchange={() => { if (parseHexColor(hexDraft)) finishChange(); else cancelChange(); }}
						onValueBlur={finishHexEdit}
					/>
				</label>
				{/if}
				
			</div>
			{#if format !== 'picker'}
				<div class="color-picker__channels">
					{#each channels as channel, index (channel.label)}
						<Slider
							onChange={finishChange}
							onpointercancel={cancelChange}
							label={channel.label}
							showInput
							aria-describedby={channelError ? `${triggerId}-channel-error` : undefined}
							aria-invalid={!!channelError || undefined}
							min={channel.min}
							max={channel.max}
							step={channel.step}
							background={channelBackground(index)}
							value={channel.value}
							oninput={(event) => editChannel(index, event.currentTarget.value)}
						/>
					{/each}
				</div>
			{/if}
			{#if hexError}
				<p class="color-picker__error" id={`${triggerId}-hex-error`} role="alert">{hexError}</p>
			{/if}
			{#if channelError}
				<p class="color-picker__error" id={`${triggerId}-channel-error`} role="alert">{channelError}</p>
			{/if}
			<hr class="loaf-sm loaf-full">
			
			<div class="color-picker__actions">
				<div class="color-picker__format">
<Selector
					id={`${triggerId}-format`}
					label="Format"
					aria-label="Color format"
					selected={format}
					options={modes}
					onValueChange={changeFormat}
				/>
				</div>
				
				
				<button class="loaf-button" type="button" aria-label="Pick color from screen" title="Pick color from screen" onclick={sampleScreenColor} disabled={!eyeDropperAvailable}><PipetteIcon aria-hidden="true" /></button>
				<button class="loaf-button color-picker__copy" class:color-picker__copy--success={copySuccess} type="button" aria-label="Copy color" title="Copy color" onclick={copyColor}><CopyIcon aria-hidden="true" /></button>
			</div>
			{#if !eyeDropperAvailable}
				<p class="color-picker__unavailable">Screen picking isn't available in this browser.</p>
			{/if}
			<p class="color-picker__status" role="status" aria-live="polite">{status}</p>
		</div>
	</Popover>
</div>

<style>
	.color-picker__copy--success :global(svg) {
		animation: color-copy-success var(--loaf-duration-settle) var(--loaf-ease-out);
	}
	@keyframes color-copy-success {
		45% { transform: scale(1.25) rotate(-8deg); }
		100% { transform: scale(1); }
	}
	@media (prefers-reduced-motion: reduce) {
		.color-picker__copy--success :global(svg) {
			animation: none;
		}
	}

	.color-picker {
		position: relative;
		min-width: 0;
	}
	.color-picker__trigger {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		padding-left: 0.3125rem;
		padding-top: 0.3125rem;
		padding-bottom: 0.3125rem;
		min-width: 0;
		text-align: start;
	}
	.color-picker__trigger-value {
		font-family: var(--loaf-font-family-code, 'Fira Mono', monospace);
		font-size: var(--loaf-font-size-sm);
	}
	.color-picker__trigger-action {
		margin-inline-start: auto;
		color: var(--loaf-accent-secondary);
		font-size: var(--loaf-font-size-sm);
	}
	.color-picker__swatch {
		width: 2.375rem;
		height: 2.375rem;
		flex: 0 0 auto;
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-item-radius);
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.color-picker--invalid .color-picker__trigger {
		border-color: var(--loaf-error);
	}
	.color-picker__form-value {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
	/*
	 * Anchored to .color-picker so this outranks Popover's scoped
	 * .popover-container { position: relative } no matter which stylesheet is
	 * injected first. A collapsed popover must stay out of flow: if the tie is
	 * lost while styles are still loading, the hidden panel sits in flow and
	 * stretches the card (and every sibling card, via flex stretch).
	 */
	.color-picker :global(.popover-container.color-picker__popover) {
		z-index: 1000;
		box-sizing: border-box;
		padding: var(--loaf-spacing-md);
		position: absolute;
		top: calc(100% + 0.375rem);
		left: 0;
		width: min(23rem, calc(100vw - 1rem));
		max-height: calc(100dvh - 1rem);
		overflow-y: auto;
	}

	/* Mobile: the picker slides up as a full-width sheet, mirroring the dialog's mobile behavior. */
	@media screen and (max-width: 37.5rem) {
		.color-picker :global(.popover-container.color-picker__popover) {
			position: fixed;
			inset-inline: 0;
			top: auto;
			bottom: 0;
			width: 100%;
			max-width: 100%;
			max-height: 85dvh;
			overflow-y: auto;
			border-width: var(--loaf-border-width) 0 0;
			border-radius: var(--loaf-overlay-radius) var(--loaf-overlay-radius) 0 0;
			padding-bottom: max(var(--loaf-spacing-md), env(safe-area-inset-bottom));
			transform-origin: center bottom;
			transform: translateY(100%);
			transition:
				transform var(--loaf-duration-glide) var(--loaf-ease-fluid),
				opacity var(--loaf-duration-enter) var(--loaf-ease-out);
		}

		.color-picker :global(.popover-container.color-picker__popover.expanded) {
			transform: translateY(0);
		}
	}
	.color-picker__dialog {
		display: grid;
		min-width: 0;
		gap: var(--loaf-spacing-xs);
	}
	.color-picker__plane {
		position: relative;
		width: 100%;
		height: clamp(6rem, 27vw, 7.5rem);
		min-height: 10rem;
		outline: 3px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background-color: var(--picker-hue);
		background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent);
		background-blend-mode: normal, normal;
		touch-action: none;
		cursor: crosshair;
	}
	.color-picker__plane:focus-visible {
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: var(--loaf-focus-offset);
	}
	.color-picker__plane-cursor {
		position: absolute;
		width: 1.125rem;
		height: 1.125rem;
		border: 2px solid #fff;
		border-radius: var(--loaf-radius-circle);
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.65);
		transform: translate(-50%, -50%);
		pointer-events: none;
	}
	.color-picker__hue label,
	.color-picker__hex {
		display: flex;
		align-items: center;
		font-size: var(--loaf-label-font-size);
		font-weight: var(--loaf-font-weight-semibold);
	}
	.color-picker__hue label {
		justify-content: space-between;
	}
	.color-picker__hue label span {
		font-family: var(--loaf-font-family-code, 'Fira Mono', monospace);
		font-size: var(--loaf-caption-font-size);
		font-weight: var(--loaf-body-font-weight);
		color: var(--loaf-text);
	}
	.color-picker__values {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: end;
		gap: var(--loaf-gap-inline);
	}
	.color-picker__hex {
		align-items: stretch;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
	}

	:global(.color-picker__hex-control input.input) {
		font-family: var(--loaf-font-family-code, 'Fira Mono', monospace);
		font-size: var(--loaf-font-size-sm);
	}
	.color-picker__channels {
		display: flex;
		flex-direction: column;
		width: 100%;
	}
	.color-picker__actions {
		display: flex;
		flex-direction: row;
		gap: var(--loaf-spacing-2xs);
		flex-wrap: wrap;
	}

	.color-picker__format {
		display: inline-flex;
	}
	.color-picker__actions button {
		min-inline-size: var(--loaf-touch-target);
		padding-inline: var(--loaf-control-padding-x-sm);
		flex: 0 0 auto;
	}

/* Ensure Iconify SVG maintains correct size inside flex box without collapsing */
	.color-picker__actions button :global(svg) {
		width: var(--loaf-icon-size-control);
		height: var(--loaf-icon-size-control);
		flex-shrink: 0;
	}
	.color-picker__unavailable,
	.color-picker__status,
	.color-picker__error {
		margin: 0;
		font-size: var(--loaf-caption-font-size);
		line-height: var(--loaf-line-height-compact);
	}
	.color-picker__unavailable {
		color: var(--loaf-text);
	}
	.color-picker__error {
		color: var(--loaf-error);
	}
	.color-picker__status:empty {
		display: none;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.popover-container.color-picker__popover) {
			transition: none;
		}
	}
</style>
