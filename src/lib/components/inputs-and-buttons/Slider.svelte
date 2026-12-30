<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	const field = useField();
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Tick = {
		value: number;
		label?: string;
	};

	type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'min' | 'max' | 'step'> & {
		value?: number;
		onChange?: (value: number) => void;
		min?: number;
		max?: number;
		step?: number | 'any';
		ticks?: Tick[];
		variant?: 'default' | 'bulky';
		label?: string;
		showInput?: boolean;
		background?: string;
		style?: string;
	};

	let {
		value = $bindable(0), onChange,
		min = 0,
		max = 1,
		step = 'any',
		ticks = [],
		variant = 'default',
		label,
		showInput = false,
		background,
		class: className = '',
		style,
		...rest
	}: Props = $props();

	const validRange = $derived(Number.isFinite(min) && Number.isFinite(max) && max > min);
	let input: HTMLInputElement;
	let numberDraft = $state(String(value));
	let numberEditing = $state(false);
	const generatedId = $props.id();
	const numberId = `slider-${generatedId}-value`;
	let pointerId = $state<number | null>(null);
	const initial = untrack(() => value);
	let pending: { start: number; last: number } | undefined;

	function update(next: number) {
		if (next === value) return;
		pending = { start: pending?.last === value ? pending.start : value, last: next };
		value = next;
	}

	function finishEdit(dispatchChange = true) {
		const edit = pending;
		pending = undefined;
		if (edit && edit.last === value && edit.start !== value && !rest.disabled && !rest.readonly) {
			if (dispatchChange) input.dispatchEvent(new Event('change', { bubbles: true }));
			onChange?.(edit.last);
		}
	}

	function cancelEdit() {
		pointerId = null;
		if (pending?.last === value) value = pending.start;
		pending = undefined;
		input.value = String(value);
		input.step = String(nativeStep);
	}
	const dragging = $derived(pointerId !== null && !rest.disabled && !rest.readonly);
	$effect(() => {
		if (!numberEditing) numberDraft = String(value);
	});
	$effect(() => {
		if (rest.readonly || rest.disabled) {
			if (pointerId !== null) cancelEdit();
			pending = undefined;
		} else if (value !== pending?.last) pending = undefined;
	});

	const progress = $derived(
		validRange && Number.isFinite(value) ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0
	);

	const visibleTicks = $derived(
		validRange
			? ticks.filter(
					(tick) => Number.isFinite(tick.value) && tick.value >= min && tick.value <= max
				)
			: []
	);

	// Only an explicitly selected off-grid tick needs an exception to the native step.
	const offStepTick = $derived(typeof step === 'number' && step > 0 &&
		visibleTicks.some((tick) => tick.value === value) &&
		Math.abs((value - min) / step - Math.round((value - min) / step)) > 1e-8);
	const nativeStep = $derived(offStepTick ? 'any' : step);


	function commit(next: number, change = false, syncDraft = true) {
		if (rest.readonly || rest.disabled) {
			input.value = String(value);
			numberDraft = String(value);
			return;
		}
		const previous = value;
		input.step = 'any';
		input.value = String(next);
		update(input.valueAsNumber);
		input.step = String(nativeStep);
		if (value !== previous) {
			input.dispatchEvent(new Event('input', { bubbles: true }));
		}
		if (change) finishEdit();
		if (syncDraft) numberDraft = String(value);
	}

	function commitNumberDraft() {
		if (rest.readonly || rest.disabled) {
			numberDraft = String(value);
			return;
		}
		if (!validRange) {
			numberDraft = String(value);
			return;
		}
		const next = Number(numberDraft);
		if (numberDraft.trim() === '' || !Number.isFinite(next)) {
			numberDraft = String(value);
			return;
		}
		input.step = 'any';
		input.value = String(next);
		const bounded = input.valueAsNumber;
		const stepped = typeof step === 'number' && step > 0
			? min + Math.max(0, Math.min(Math.floor((max - min) / step), Math.round((bounded - min) / step))) * step
			: bounded;
		commit(stepped, false, false);
	}

	function moveToNearestTick(clientX: number, bounds: DOMRect) {
		if (rest.readonly) return;
		const ratio = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
		const position = min + (input.matches(':dir(rtl)') ? 1 - ratio : ratio) * (max - min);
		const nearest = visibleTicks.reduce<number | undefined>((best, tick) =>
			best === undefined || Math.abs(tick.value - position) < Math.abs(best - position) ? tick.value : best, undefined
		);
		if (nearest !== undefined) commit(nearest);
	}

	function finishPointer() {
		if (pointerId === null) return;
		if (rest.readonly || rest.disabled) return cancelEdit();
		if (pending && validRange && Number.isFinite(input.valueAsNumber)) {
			const current = input.valueAsNumber;
			const nearestTick = visibleTicks.reduce<number | undefined>((best, tick) =>
				best === undefined || Math.abs(tick.value - current) < Math.abs(best - current) ? tick.value : best, undefined
			);
			const next = nearestTick ?? (typeof step === 'number' && step > 0
				? min + Math.round((current - min) / step) * step
				: current);
			commit(Math.max(min, Math.min(max, next)));
		}
		pointerId = null;
		input.step = String(nativeStep);
		// Only tick dragging prevents the browser's own change event.
		finishEdit(visibleTicks.length > 0);
	}
</script>

<svelte:window
	onpointerup={(event) => { if (event.pointerId === pointerId) finishPointer(); }}
	onpointercancel={(event) => { if (event.pointerId === pointerId) cancelEdit(); }}
/>

<div
	class="slider {className}"
	class:slider--labelled={!!label || showInput}
	class:slider--bulky={variant === 'bulky'}
	class:loaf-disabled={!!rest.disabled}
	class:slider--dragging={dragging}
	style="--progress: {progress}; --slider-motion: var(--loaf-duration-enter) var(--loaf-ease-out); --slider-track-background: {background ?? 'var(--loaf-surface-secondary)'}; --slider-progress-background: {background ? 'transparent' : 'var(--loaf-accent)'}; {style ?? ''}"
>
	{#if label || showInput}
		<div class="slider__header">
			{#if label}<span class="slider__label">{label}</span>{/if}
			{#if showInput}
				<label class="slider__number-label" for={numberId}>{label ?? rest['aria-label'] ?? 'Value'}</label>
				<input class="input slider__number" id={numberId} type="number" value={numberDraft}
					min={validRange ? min : undefined} max={validRange ? max : undefined} step={step}
					disabled={!!rest.disabled} readonly={!!rest.readonly}
					aria-label={label ? `${label} value` : rest['aria-label'] ? `${rest['aria-label']} value` : 'Slider value'}
					onfocus={() => numberEditing = true}
					oninput={(event) => {
						if (rest.readonly || rest.disabled) {
							numberDraft = String(value);
							event.currentTarget.value = String(value);
							return;
						}
						numberDraft = event.currentTarget.value;
						if (numberDraft.trim() !== '' && Number.isFinite(event.currentTarget.valueAsNumber)) commitNumberDraft();
					}}
					onchange={() => { commitNumberDraft(); finishEdit(); }}
					onblur={() => { finishEdit(); numberEditing = false; }}
				/>
			{/if}
		</div>
	{/if}
	<input
		id={field.id}
		aria-describedby={field.description}
		aria-invalid={field.invalid}
		aria-labelledby={label || rest['aria-label'] ? undefined : field.labelId}
		{...rest}
		defaultValue={String(initial)}
		use:resetWithForm={() => {
			pending = undefined;
			pointerId = null;
			value = initial;
			numberDraft = String(initial);
		}}
		bind:this={input}
		type="range"
		aria-label={label ?? rest['aria-label']}
		aria-readonly={rest.readonly || undefined}
		value={value}
		{min}
		{max}
		step={nativeStep}
		style:touch-action={visibleTicks.length ? 'none' : undefined}
		onpointerdown={(event) => {
			rest.onpointerdown?.(event);
			if (rest.readonly) event.preventDefault();
			if (event.defaultPrevented || rest.disabled || rest.readonly || event.button !== 0 || !event.isPrimary) return;
			pointerId = event.pointerId;
			pending = undefined;
			input.step = 'any';
			if (!visibleTicks.length) return;
			event.preventDefault();
			input.focus();
			input.setPointerCapture?.(event.pointerId);
			const bounds = input.getBoundingClientRect();
			if (bounds.width > 0) moveToNearestTick(event.clientX, bounds);
		}}
		onpointermove={(event) => {
			if (event.pointerId === pointerId && visibleTicks.length) {
				const bounds = input.getBoundingClientRect();
				if (bounds.width > 0) moveToNearestTick(event.clientX, bounds);
			}
			rest.onpointermove?.(event);
		}}
		onkeydown={(event) => {
			rest.onkeydown?.(event);
			if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) return;
			if (rest.readonly) event.preventDefault();
			else if (!event.defaultPrevented && !dragging) input.step = String(step);
		}}
		oninput={(event) => {
			if (rest.readonly || rest.disabled) {
				event.preventDefault();
				event.currentTarget.value = String(value);
				return;
			}
			update(event.currentTarget.valueAsNumber);
			if (!dragging) input.step = String(nativeStep);
			rest.oninput?.(event);
		}}
		onchange={(event) => {
			if (rest.readonly || rest.disabled) return;
			rest.onchange?.(event);
			if (!dragging) finishEdit(false);
		}}
	/>
	<div class="slider__thumb-track" aria-hidden="true"><span class="slider__thumb"></span></div>

	{#if visibleTicks.length}
		<div class="slider__marks">
			{#each visibleTicks as tick (tick.value)}
				<button
					type="button"
					class="slider__tick"
					class:slider__tick--active={value === tick.value}
					class:slider__tick--endpoint={tick.value === min || tick.value === max}
					style:inset-inline-start={tick.value === min
						? 'var(--slider-tick-edge-inset)'
						: tick.value === max
							? 'calc(100% - var(--slider-tick-edge-inset))'
							: `${((tick.value - min) / (max - min)) * 100}%`}
					aria-label={tick.label ?? `Set value to ${tick.value}`}
					aria-pressed={value === tick.value}
					title={tick.label ?? String(tick.value)}
					disabled={!!rest.disabled || !!rest.readonly}
					onclick={() => commit(tick.value, true)}
				></button>
			{/each}
		</div>
	{/if}
</div>

<style>

.slider__header {
	display: flex;
	justify-content: space-between;
	gap: var(--loaf-gap-stack);
	font-size: var(--loaf-label-font-size);
	padding-inline: var(--loaf-container-padding);
	align-items: center;
	min-width: 0;
}

.slider__label {
    font-size: var(--loaf-label-font-size);
    font-weight: var(--loaf-label-font-weight);
}

.slider__number-label {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
}

.slider__header > input.slider__number {
	box-sizing: border-box;
	flex: 0 0 auto;
	width: min(5.5rem, 40%);
	min-width: 0;
	min-block-size: var(--loaf-control-height-sm);
	max-width: min(5.5rem, 40%);
	padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-sm);
	border: var(--loaf-border-width-strong) solid var(--loaf-border-color);
	border-radius: var(--loaf-control-radius);
	background: var(--loaf-surface-secondary);
	box-shadow: var(--loaf-shadow-sm);
	color: var(--loaf-text);
	font-size: var(--loaf-font-size-sm);
}

.slider__header > input.slider__number:focus-visible {
	outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
	outline-offset: var(--loaf-focus-offset);
}

.slider--labelled {
	--slider-center: calc(100% - var(--slider-hit-size) / 2);
}

.slider {
    position: relative;
    isolation: isolate;
    width: 100%;
    --slider-thumb-size: 1.25rem;
    --slider-track-size: 0.75rem;
    --slider-hit-size: var(--loaf-control-height-sm);
	--slider-tick-edge-inset: 0.4375rem;
}

.slider--bulky {
    --slider-thumb-size: 32px;
    --slider-track-size: 24px;
	--slider-hit-size: 2.25rem;

}

/* Track */
.slider::before,
.slider::after {
    content: '';
    position: absolute;
    z-index: 0;
    top: var(--slider-center, 50%);
    inset-inline: calc(var(--slider-thumb-size) / 2);
    width: auto;
    height: var(--slider-track-size);
    border-radius: var(--loaf-radius-pill);
    pointer-events: none;
    transform: translateY(-50%);
}

.slider::before {
	background: var(--slider-track-background);
}

/* Animated progress */
.slider::after {
    background: var(--slider-progress-background);
    width: calc((100% - var(--slider-thumb-size)) * var(--progress));
    transition: width var(--slider-motion);
}

@media (pointer: coarse) {
  .slider {
    --slider-hit-size: var(--loaf-touch-target);
  }

  .slider input[type='range']::-webkit-slider-thumb {
    width: max(var(--loaf-touch-target), var(--slider-thumb-size));
    height: max(var(--loaf-touch-target), var(--slider-thumb-size));
  }

  .slider input[type='range']::-moz-range-thumb {
    width: max(var(--loaf-touch-target), var(--slider-thumb-size));
    height: max(var(--loaf-touch-target), var(--slider-thumb-size));
  }

  .slider:not(:has(.slider__marks))::after,
  .slider:not(:has(.slider__marks)) .slider__thumb {
    transition: none;
  }
}

@media (prefers-reduced-motion: reduce) {
    .slider::after,
    .slider__thumb {
        transition: none;
    }
}

/* The range owns interaction; only these decorative layers glide. */
.slider__thumb-track {
	position: absolute;
	z-index: 3;
	top: var(--slider-center, 50%);
	inset-inline: calc(var(--slider-thumb-size) / 2);
	pointer-events: none;

}

.slider__thumb {
	position: relative;
	display: block;
	width: 0;
	inset-inline-start: calc(var(--progress) * 100%);
	transition: inset-inline-start var(--slider-motion);
}



.slider__thumb::before {
	content: '';
	position: absolute;
	inset-inline-start: calc(var(--slider-thumb-size) / -2);
	top: calc(var(--slider-thumb-size) / -2);
	box-sizing: border-box;
	width: var(--slider-thumb-size);
	height: var(--slider-thumb-size);
	border: var(--loaf-border-width) solid var(--loaf-border-color);
	border-radius: var(--loaf-radius-circle);
	background: var(--loaf-surface);
	box-shadow: var(--loaf-shadow-sm);
	transform-origin: center;
	transition: transform var(--loaf-duration-hover) var(--loaf-ease-out);
}

.slider:hover .slider__thumb::before {
	transform: scale(1.1);
}

.slider:active .slider__thumb::before {
	transform: scale(.92);
}

.slider input[type='range'] {
    position: relative;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    width: 100%;
    height: var(--slider-hit-size);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--loaf-control-radius);
    background: transparent;
    box-shadow: none;
    appearance: none;
    -webkit-appearance: none;
    cursor: pointer;
}

.slider input[type='range']:focus-visible {
    outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
    outline-offset: var(--loaf-focus-offset);
}

/* The range input sets its own cursor, so the global class cursor needs a scoped override. */
.slider.loaf-disabled input[type='range'] {
    cursor: not-allowed;
}

.slider input[type='range']::-webkit-slider-runnable-track {
    height: var(--slider-track-size);
    border: 0;
    border-radius: var(--loaf-radius-pill);
    background: transparent;

}

.slider input[type='range']::-webkit-slider-thumb {
    opacity: 0;
    box-sizing: border-box;
    width: var(--slider-thumb-size);
    height: var(--slider-thumb-size);
    margin-top: calc(
        (var(--slider-track-size) - var(--slider-thumb-size)) / 2
    );
    border: var(--loaf-border-width) solid var(--loaf-border-color);
    border-radius: var(--loaf-radius-circle);
    background: var(--loaf-surface);
    box-shadow: var(--loaf-shadow-sm);
    appearance: none;
    -webkit-appearance: none;
    transition:
        transform var(--loaf-duration-hover) var(--loaf-ease-out),
        box-shadow var(--loaf-duration-hover) var(--loaf-ease-out);
}

.slider input[type='range']:active::-webkit-slider-thumb {
    transform: scale(.9);
}

.slider input[type='range']::-moz-range-track {
    height: var(--slider-track-size);
    border: 0;
    border-radius: var(--loaf-radius-pill);
    background: transparent;
}

.slider input[type='range']::-moz-range-progress {
    background: transparent;
}

/* Firefox thumb */
.slider input[type='range']::-moz-range-thumb {
    opacity: 0;
    box-sizing: border-box;
    width: var(--slider-thumb-size);
    height: var(--slider-thumb-size);
    border: var(--loaf-border-width) solid var(--loaf-border-color);
    border-radius: var(--loaf-radius-circle);
    background: var(--loaf-surface);
    box-shadow: var(--loaf-shadow-sm);
    transition:
        transform var(--loaf-duration-hover) var(--loaf-ease-out),
        box-shadow var(--loaf-duration-hover) var(--loaf-ease-out);
}

.slider input[type='range']:active::-moz-range-thumb {
    transform: scale(.9);
}

/* Clickable ticks */
.slider__marks {
    position: absolute;
    z-index: 2;
    top: var(--slider-center, 50%);
    inset-inline: calc(var(--slider-thumb-size) / 2);
    height: 0;
    pointer-events: none;
}

.slider__tick {
    position: absolute;
    top: 0;
    /* The range handles pointer input; ticks are keyboard destinations. */
    min-block-size: 0;
    min-inline-size: 0;
    width: 10px;
    height: 10px;
    padding: 0;
    border: var(--loaf-border-width-strong) solid var(--loaf-surface);
    border-radius: var(--loaf-radius-circle);
    background: var(--loaf-text);
	opacity: 0.5;
    box-shadow: var(--loaf-shadow-sm);
    translate: -50% -50%;
    pointer-events: none;
    cursor: pointer;
    transition:
        transform var(--loaf-duration-hover) var(--loaf-ease-out),
        background-color var(--loaf-duration-hover) var(--loaf-ease-out),
        box-shadow var(--loaf-duration-hover) var(--loaf-ease-out);
}

.slider__tick--endpoint {
	box-shadow: none;
}

.slider__tick:hover {
    transform: scale(1.25);
}

.slider__tick--active {
    background: var(--loaf-accent);
    transform: scale(1.2);
}

button.slider__tick:active {
    filter: none;
}

.slider__tick:focus-visible {
    outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
    outline-offset: var(--loaf-focus-offset);
}

.slider__tick:disabled {
    cursor: not-allowed;
}

.slider:dir(rtl) .slider__tick {
    translate: 50% -50%;
}

@media (prefers-reduced-motion: reduce) {
    .slider::after,
    .slider__tick,
	.slider__thumb,
	.slider__thumb::before,
	.slider--dragging.slider--catching-up::after,
	.slider--dragging.slider--catching-up .slider__thumb {
        transition: none;
    }
}

</style>
