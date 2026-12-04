<script>
	let isFocused = $state(false);
	let {
		placeholder = '',
		value = $bindable(''),
		Icon = null,
		width = '100%',
		minWidth = '0',
		id = null,
		type = 'text',
		multiline = false,
		rows = 4,
		cols = undefined,
		name = undefined,
		autocomplete = undefined,
		disabled = false,
		required = false,
		inputMode = undefined,
		min = undefined,
		max = undefined,
		step = undefined,
		spellcheck = undefined,
		minLength = undefined,
		maxLength = undefined,
		'aria-label': ariaLabel = undefined,
		'aria-describedby': ariaDescribedBy = undefined,
		'aria-invalid': ariaInvalid = undefined,
		onValueInput = undefined,
		onValueBlur = undefined,
		class: className = '',
		style = undefined
	} = $props();
</script>

<div
	class="input-wrapper {className}"
	class:input-wrapper--columns={multiline && cols !== undefined}
	class:focused={isFocused}
	style="--width: {width}; --min-width: {minWidth}; {style ?? ''}"
>
	{#if Icon}
		<div class="icon">
			<Icon />
		</div>
	{/if}
	{#if multiline}
		<textarea
			bind:value
			class="input"
			class:long={multiline}
			oninput={(event) => {
				isFocused = true;
				onValueInput?.(event);
			}}
			onfocus={() => (isFocused = true)}
			onblur={(event) => {
				isFocused = false;
				onValueBlur?.(event);
			}}
			{placeholder}
			{id}
			{name}
			{autocomplete}
			{disabled}
			{required}
			inputmode={inputMode}
			minlength={minLength}
			maxlength={maxLength}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedBy}
			aria-invalid={ariaInvalid}
			{rows}
			{cols}
		></textarea>
	{:else}
		<input
			bind:value
			class="input"
			oninput={(event) => {
				isFocused = true;
				onValueInput?.(event);
			}}
			onfocus={() => (isFocused = true)}
			onblur={(event) => {
				isFocused = false;
				onValueBlur?.(event);
			}}
			{placeholder}
			{id}
			{type}
			{name}
			{autocomplete}
			{disabled}
			{required}
			inputmode={inputMode}
			min={min}
			max={max}
			step={step}
			spellcheck={spellcheck}
			minlength={minLength}
			maxlength={maxLength}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedBy}
			aria-invalid={ariaInvalid}
		/>
	{/if}
</div>

<style>
	.input-wrapper {
		border: var(--loaf-border-color) 0.125rem solid;
		border-radius: var(--loaf-radius-lg);
		width: var(--width);
		background: var(--loaf-surface-secondary);
		box-shadow: var(--loaf-shadow-md);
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
