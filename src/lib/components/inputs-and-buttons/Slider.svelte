<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Tick = {
		value: number;
		label?: string;
	};

	type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'min' | 'max' | 'step'> & {
		value?: number;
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
		value = $bindable(0),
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
	let pointerChanged = false;
	const dragging = $derived(pointerId !== null && !rest.disabled);
	$effect(() => {
		if (!numberEditing) numberDraft = String(value);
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
		const previous = value;
		input.step = 'any';
		input.value = String(next);
		value = input.valueAsNumber;
		input.step = String(nativeStep);
		if (value !== previous) {
			if (dragging) pointerChanged = true;
			input.dispatchEvent(new Event('input', { bubbles: true }));
		}
		if (change && value !== previous) input.dispatchEvent(new Event('change', { bubbles: true }));
		if (syncDraft) numberDraft = String(value);
	}

	function commitNumberDraft() {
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
		commit(stepped, true, false);
	}

	function moveToNearestTick(clientX: number, bounds: DOMRect) {
		const ratio = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
		const position = min + (input.matches(':dir(rtl)') ? 1 - ratio : ratio) * (max - min);
		const nearest = visibleTicks.reduce<number | undefined>((best, tick) =>
			best === undefined || Math.abs(tick.value - position) < Math.abs(best - position) ? tick.value : best, undefined
		);
		if (nearest !== undefined) commit(nearest);
	}

	function finishPointer() {
		if (pointerId === null) return;
		if (validRange && Number.isFinite(input.valueAsNumber)) {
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
		if (pointerChanged) {
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}
	}
</script>

<svelte:window
	onpointerup={(event) => { if (event.pointerId === pointerId) finishPointer(); }}
	onpointercancel={(event) => { if (event.pointerId === pointerId) finishPointer(); }}
/>

<div
	class="slider {className}"
	class:slider--labelled={!!label || showInput}
	class:slider--bulky={variant === 'bulky'}
	class:slider--disabled={!!rest.disabled}
	class:slider--dragging={dragging}
	style="--progress: {progress}; --slider-motion: 220ms cubic-bezier(.2, .8, .2, 1); --slider-track-background: {background ?? 'var(--loaf-surface-secondary)'}; --slider-progress-background: {background ? 'transparent' : 'var(--loaf-accent)'}; {style ?? ''}"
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
						numberDraft = event.currentTarget.value;
						if (numberDraft.trim() !== '' && Number.isFinite(event.currentTarget.valueAsNumber)) commitNumberDraft();
					}}
					onblur={() => { commitNumberDraft(); numberEditing = false; }}
				/>
			{/if}
		</div>
	{/if}
	<input
		{...rest}
		bind:this={input}
		type="range"
		aria-label={label ?? rest['aria-label']}
		bind:value
		{min}
		{max}
		step={nativeStep}
		style:touch-action={visibleTicks.length ? 'none' : undefined}
		onpointerdown={(event) => {
			rest.onpointerdown?.(event);
			if (event.defaultPrevented || rest.disabled || rest.readonly || event.button !== 0 || !event.isPrimary) return;
			pointerId = event.pointerId;
			pointerChanged = false;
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
			if (!event.defaultPrevented && !dragging &&
				['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
				input.step = String(step);
			}
		}}
		oninput={(event) => {
			if (dragging) pointerChanged = true;
			if (!dragging) input.step = String(nativeStep);
			rest.oninput?.(event);
		}}
		onchange={(event) => {
			rest.onchange?.(event);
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
					disabled={!!rest.disabled}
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
	gap: 0.75rem;
	font-size: 0.9em;
	padding: 0 1rem;
	align-items: center;
	min-width: 0;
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
	height: 2rem;
	max-width: min(5.5rem, 40%);
	padding: 0.25rem 0.4rem;
	border: 0.125rem solid var(--loaf-border-color);
	border-radius: var(--loaf-radius-md);
	background: var(--loaf-surface-secondary);
	box-shadow: var(--loaf-shadow-sm);
	color: var(--loaf-text);
	font-size: 0.875rem;
}

.slider__header > input.slider__number:focus-visible {
	outline: 2px solid var(--loaf-accent);
	outline-offset: 2px;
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
    --slider-hit-size: 2rem;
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
    border-radius: 999px;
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
    --slider-hit-size: 2.75rem;
  }

  .slider input[type='range']::-webkit-slider-thumb {
    width: max(2.75rem, var(--slider-thumb-size));
    height: max(2.75rem, var(--slider-thumb-size));
  }

  .slider input[type='range']::-moz-range-thumb {
    width: max(2.75rem, var(--slider-thumb-size));
    height: max(2.75rem, var(--slider-thumb-size));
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
	border: 1px solid var(--loaf-button-stroke);
	border-radius: 50%;
	background: var(--loaf-surface);
	box-shadow: var(--loaf-shadow-sm);
	transform-origin: center;
	transition: transform 150ms cubic-bezier(.2, .8, .2, 1);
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
    border-radius: var(--loaf-radius-md);
    background: transparent;
    box-shadow: none;
    appearance: none;
    -webkit-appearance: none;
    cursor: pointer;
}

.slider input[type='range']:focus-visible {
    outline: 2px solid var(--loaf-accent);
    outline-offset: 3px;
}

.slider--disabled {
    opacity: 0.5;
}

.slider--disabled input[type='range'] {
    cursor: not-allowed;
}

.slider input[type='range']::-webkit-slider-runnable-track {
    height: var(--slider-track-size);
    border: 0;
    border-radius: 999px;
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
    border: 1px solid var(--loaf-button-stroke);
    border-radius: 50%;
    background: var(--loaf-surface);
    box-shadow: var(--loaf-shadow-sm);
    appearance: none;
    -webkit-appearance: none;
    transition:
        transform 150ms cubic-bezier(.2, .8, .2, 1),
        box-shadow 150ms ease;
}

.slider input[type='range']:active::-webkit-slider-thumb {
    transform: scale(.9);
}

.slider input[type='range']::-moz-range-track {
    height: var(--slider-track-size);
    border: 0;
    border-radius: 999px;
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
    border: 1px solid var(--loaf-button-stroke);
    border-radius: 50%;
    background: var(--loaf-surface);
    box-shadow: var(--loaf-shadow-sm);
    transition:
        transform 150ms cubic-bezier(.2, .8, .2, 1),
        box-shadow 150ms ease;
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
    width: 10px;
    height: 10px;
    padding: 0;
    border: 2px solid var(--loaf-surface);
    border-radius: 50%;
    background: var(--loaf-text);
	opacity: 0.5;
    box-shadow: var(--loaf-shadow-sm);
    transform: translate(-50%, -50%);
    pointer-events: none;
    cursor: pointer;
    transition:
        transform 150ms ease,
        background-color 150ms ease,
        box-shadow 150ms ease;
}

.slider__tick--endpoint {
	box-shadow: none;
}

.slider__tick:hover {
    transform: translate(-50%, -50%) scale(1.25);
}

.slider__tick--active {
    background: var(--loaf-accent);
    transform: translate(-50%, -50%) scale(1.2);
}

.slider__tick:focus-visible {
    outline: 2px solid var(--loaf-accent);
    outline-offset: 3px;
}

.slider__tick:disabled {
    cursor: not-allowed;
}

.slider:dir(rtl) .slider__tick {
    transform: translate(50%, -50%);
}

.slider:dir(rtl) .slider__tick:hover {
    transform: translate(50%, -50%) scale(1.25);
}

.slider:dir(rtl) .slider__tick--active {
    transform: translate(50%, -50%) scale(1.2);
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

@media (pointer: coarse) {
  button.slider__tick {
    min-height: 10px;
 }
}

</style>

