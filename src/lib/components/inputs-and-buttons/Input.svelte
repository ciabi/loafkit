<script lang="ts">
	import { untrack, type Component } from 'svelte';
	import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';
	import { useField } from '../misc/field-context.js';

	type Props = {
		value?: string | number;
		Icon?: Component | null;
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
		value = $bindable(''), Icon, width = '100%', minWidth = '0',
		inputMode, minLength, maxLength, onValueInput, onValueBlur, onChange,
		class: className = '', style, ...rest
	}: Props = $props();
	const initial = untrack(() => value);
</script>

<div
	class="input-wrapper {className}"
	class:input-wrapper--columns={rest.multiline && rest.cols !== undefined}
	class:focused={isFocused}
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
			rows={rest.rows ?? 4} class:long={true}
			class="input"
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
	.input-wrapper {
		border: var(--loaf-border-color) 2px solid;
		border-radius: var(--loaf-radius-lg);
		width: var(--width);
		background: var(--loaf-surface-secondary);
		box-shadow: var(--loaf-shadow-sm);
		min-width: var(--min-width);
		max-height: fit-content;
		display: flex;
		flex-direction: row;
		gap: 0.3125rem;
		padding: 0.75rem 1rem;

		align-items: center;
		transition: border-color 300ms cubic-bezier(1, 0, 0, 1), box-shadow 300ms cubic-bezier(1, 0, 0, 1);
	}

	.input-wrapper:has(textarea) {
		border-radius: var(--loaf-radius-lg);
		padding: 1rem 1rem;

	}

	.input-wrapper--columns {
		width: fit-content;
		max-width: min(var(--width), 100%);
	}

	.input-wrapper.focused {
		border: var(--loaf-accent) 2px solid;
		box-shadow: 0px 0px 0px 3px color-mix(in srgb, var(--loaf-accent) 30%, transparent);
	}

	.input-wrapper:has(.input[aria-invalid='true']) {
		border-color: var(--loaf-error);
	}

	.input {
		min-width: 0;
		font-size: 0.875rem;
		width: 100%;
		border: none;
		overflow: auto;
		background: none;
		outline: none;
		resize: none;
		color: var(--loaf-text);
	}

	.input-wrapper--columns textarea.input {
		width: auto;
	}

	@media (pointer: none), (pointer: coarse) {
		.input {
			font-size: 1rem;
		}
		input:focus {
			font-size: 1rem;
		}
	}

	.icon {
		opacity: 0.5;
		transition: opacity 300ms cubic-bezier(1, 0, 0, 1);
	}

	.input-wrapper.focused > .icon {
		opacity: 1;
	}
</style>
