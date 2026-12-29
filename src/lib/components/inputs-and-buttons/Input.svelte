<script lang="ts">
	import { untrack, type Component, type ComponentType } from 'svelte';
	import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';
	import { useField } from '../misc/field-context.js';

	type Props = {
		value?: string | number;
		Icon?: Component | ComponentType | null;
		width?: string;
		minWidth?: string;
		style?: string;
		inputMode?: HTMLInputAttributes['inputmode'];
		minLength?: number;
		maxLength?: number;
		onValueInput?: (event: Event) => void;
		onValueBlur?: (event: FocusEvent) => void;
		onChange?: (value: string) => void;
	} & (
		| ({ multiline?: false } & Omit<HTMLInputAttributes, 'value' | 'style'>)
		| ({ multiline: true } & Omit<HTMLTextareaAttributes, 'value' | 'style'>)
	);

	const field = useField();
	let isFocused = $state(false);
	let {
		value = $bindable(''),
		Icon,
		width = '100%',
		minWidth = '0',
		inputMode,
		minLength,
		maxLength,
		onValueInput,
		onValueBlur,
		onChange,
		class: className = '',
		style,
		...rest
	}: Props = $props();

	const initial = untrack(() => value);
	const interactable = $derived(Boolean(!rest.disabled && !rest.readonly));
</script>

<div
	class="input-wrapper {className}"
	class:input-wrapper--columns={rest.multiline && rest.cols !== undefined}
	class:focused={isFocused}
	class:loaf-disabled={!interactable}
	style="--width: {width}; --min-width: {minWidth}; {style ?? ''}"
>
	{#if Icon}
		<div class="icon">
			<Icon />
		</div>
	{/if}
	{#if rest.multiline}
		<textarea
			id={field.id}
			aria-labelledby={rest['aria-label'] ? undefined : field.labelId}
			aria-describedby={field.description}
			aria-invalid={field.invalid}
			required={field.required}
			inputmode={inputMode}
			minlength={minLength}
			maxlength={maxLength}
			{...rest}
			rows={rest.rows ?? 4}
			class="input"
			class:long={true}
			class:loaf-disabled={!interactable}
			defaultValue={initial}
			bind:value
			oninput={(event) => {
				isFocused = true;
				onValueInput?.(event);
				rest.oninput?.(event);
			}}
			onchange={(event) => {
				if (!rest.disabled && !rest.readonly) onChange?.(event.currentTarget.value);
				rest.onchange?.(event);
			}}
			onfocus={(event) => {
				isFocused = true;
				rest.onfocus?.(event);
			}}
			onblur={(event) => {
				isFocused = false;
				onValueBlur?.(event);
				rest.onblur?.(event);
			}}
		></textarea>
	{:else}
		<input
			id={field.id}
			aria-labelledby={rest['aria-label'] ? undefined : field.labelId}
			aria-describedby={field.description}
			aria-invalid={field.invalid}
			required={field.required}
			inputmode={inputMode}
			minlength={minLength}
			maxlength={maxLength}
			{...rest}
			type={rest.type ?? 'text'}
			class="input"
			class:loaf-disabled={!interactable}
			defaultValue={initial}
			bind:value
			oninput={(event) => {
				isFocused = true;
				onValueInput?.(event);
				rest.oninput?.(event);
			}}
			onchange={(event) => {
				if (!rest.disabled && !rest.readonly) onChange?.(event.currentTarget.value);
				rest.onchange?.(event);
			}}
			onfocus={(event) => {
				isFocused = true;
				rest.onfocus?.(event);
			}}
			onblur={(event) => {
				isFocused = false;
				onValueBlur?.(event);
				rest.onblur?.(event);
			}}
		/>
	{/if}
</div>

<style>

    .input--surface {
	--loaf-input-bg: var(--loaf-surface);
    }
	.input-wrapper {
	   --_loaf-input-bg: var(--loaf-input-bg, var(--loaf-surface-secondary));
		border: var(--loaf-border-color) var(--loaf-border-width) solid;
		border-radius: var(--loaf-radius-lg);
		width: var(--width);
		background: var(--_loaf-input-bg);
		box-shadow: var(--loaf-shadow-sm);
		min-width: var(--min-width);
		max-height: fit-content;
		display: flex;
		flex-direction: row;
		gap: var(--loaf-spacing-xs);
		padding: var(--loaf-control-padding-y) var(--loaf-control-padding-x);

		align-items: center;
		transition:
			border-color var(--loaf-duration-enter) var(--loaf-ease-out),
			box-shadow var(--loaf-duration-enter) var(--loaf-ease-out);
	}

	.input-wrapper:has(input) {
		min-block-size: max(var(--loaf-control-height), var(--loaf-touch-target));
		border-radius: var(--loaf-control-radius);
		padding-block: max(0px, calc(var(--loaf-control-padding-y) + var(--loaf-border-width) - var(--loaf-border-width)));
	}

	:where(input).input {
		font-size: var(--loaf-control-font-size);
		line-height: var(--loaf-control-line-height);
	}

	.input-wrapper:has(textarea) {
		border-radius: var(--loaf-radius-md);
		padding: var(--loaf-spacing-lg);

	}

	.input-wrapper--columns {
		width: fit-content;
		max-width: min(var(--width), 100%);
	}

	.input-wrapper.focused {
		border-color: var(--loaf-focus-ring);
		box-shadow: 0px 0px 0px 3px color-mix(in srgb, var(--loaf-focus-ring) 30%, transparent);
	}

	.input-wrapper:has(.input[aria-invalid='true']) {
		border-color: var(--loaf-error);
	}

	.input {
		min-width: 0;
		width: 100%;
		border: none;
		overflow: auto;
		background: none;
		outline: none;
		resize: none;
		color: var(--loaf-text);
	}

	:where(textarea).input {
		font-size: var(--loaf-font-size-sm);
	}

	.input-wrapper--columns textarea.input {
		width: auto;
	}

	@media (pointer: none), (pointer: coarse) {
		.input-wrapper {
			min-block-size: var(--loaf-touch-target);
		}

		.input {
			/* Keep editable text at least 16px on touch devices. */
			font-size: max(16px, var(--loaf-control-font-size));
		}
	}

	.icon {
		opacity: 0.5;
		transition: opacity var(--loaf-duration-enter) var(--loaf-ease-out);
	}

	.input-wrapper.focused > .icon {
		opacity: 1;
	}
</style>
