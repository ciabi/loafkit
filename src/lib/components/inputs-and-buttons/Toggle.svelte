<script lang="ts">
	import { untrack } from 'svelte';
	import { useField, resetWithForm } from '../misc/field-context.js';
	const field = useField();
	interface Props {
		checked?: boolean;
		label?: string;
		disabled?: boolean;
		fullWidth?: boolean;
		id?: string;
		name?: string;
		required?: boolean;
		readonly?: boolean;
		onChange?: (value: boolean) => void;
		value?: string;
		'aria-labelledby'?: string;
		'aria-label'?: string;
		'aria-describedby'?: string;
		'aria-invalid'?: boolean;
		class?: string;
		style?: string;
		onclick?: (
			event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }
		) => void | Promise<void>;
	}

	let {
		checked = $bindable(false),
		label = '',
		disabled = false,
		fullWidth = false,
		name, required = field.required, readonly = false,
		onChange, value = 'on',
		id = field.id,
		'aria-label': ariaLabel, 'aria-labelledby': labelledBy,
		'aria-describedby': ariaDescribedBy = field.description,
		'aria-invalid': ariaInvalid = field.invalid,
		class: className = '',
		style,
		onclick
	}: Props = $props();
	let trigger: HTMLButtonElement;
	const initial = untrack(() => checked);
</script>


<button
	bind:this={trigger}
	use:resetWithForm={() => checked = initial}
	aria-readonly={readonly || undefined}
	aria-required={required}
	{id}
	type="button"
	class="loaf-button toggle-container {className}"
	{style}
	class:transparent={!label}
	role="switch"
	aria-checked={checked}
	aria-label={ariaLabel}
	aria-labelledby={labelledBy ?? (ariaLabel || label ? undefined : field.labelId)}
	aria-describedby={ariaDescribedBy}
	aria-invalid={ariaInvalid}
	disabled={disabled}
	onclick={(event) => {
		if (disabled || readonly) return;
		if (onclick) return onclick(event);
		checked = !checked;
		onChange?.(checked);
	}}
	class:full={fullWidth}
	class:loaf-disabled={disabled}
>
	{#if label}
		<h4 class="toggle-title">{label}</h4>
	{/if}
	<div class="toggle" class:enabled={checked}>
		<div class="toggle-switcher"></div>
	</div>
</button>
{#if required && !readonly}
	<input type="checkbox" {name} {checked} defaultChecked={initial} {value} {disabled} required tabindex="-1"
		style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"
		oninvalid={(event) => { event.preventDefault(); trigger.focus(); }} />
{:else if name && checked}
	<input type="hidden" {name} {value} {disabled} />
{/if}

<style>
	.toggle-container {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--loaf-gap-stack);
		justify-content: space-between;
		text-align: start;
		padding: var(--loaf-control-padding-y) var(--loaf-control-padding-x-lg);
		border-radius: var(--loaf-control-radius);
		overflow: visible;
	}

	.toggle-container.full {
		width: 100%;
	}

	.toggle-container[aria-invalid='true'] {
		border-color: var(--loaf-error);
	}

	.toggle {
		--switcher-width: 32px;
		--track-height: 26px;

		--track-width: calc(var(--switcher-width) * 1.6 + 4px);

		box-sizing: border-box;
		width: var(--track-width);
		height: var(--track-height);
		border-radius: var(--loaf-radius-pill);
		background: var(--loaf-toggle-bg);
		transition: background-color var(--loaf-duration-enter) var(--loaf-ease-out);
		flex-shrink: 0;

		position: relative;
	}

	.toggle-switcher {
		position: absolute;
		top: 2px;
		left: 2px;

		height: calc(var(--track-height) - 4px);
		width: var(--switcher-width);

		background: var(--loaf-white);
		border-radius: var(--loaf-radius-pill);
		transform: translateX(0);
		transition: transform var(--loaf-duration-enter) var(--loaf-ease-out);
	}

	.toggle.enabled {
		background: var(--loaf-toggle-bg-enabled);
	}

	/* FIX 4: Perfectly scales the slide path to stop precisely 2px away from the right edge */
	.toggle.enabled .toggle-switcher {
		transform: translateX(calc(var(--track-width) - var(--switcher-width) - 4px));
	}

	/* RTL layout handles the mirror transformation evenly */
	.toggle:dir(rtl) .toggle-switcher {
		left: auto;
		right: 2px;
	}

	.toggle:dir(rtl).enabled .toggle-switcher {
		transform: translateX(calc((var(--track-width) - var(--switcher-width) - 4px) * -1));
	}

	.toggle-title {
		margin: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.toggle-container.transparent {
		min-block-size: var(--loaf-touch-target);
		background-color: transparent;
		border: none;
		padding: 0;
		filter: none;
	}


</style>
