<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { useSwitcher } from './switcher-context.js';

	let {
		value, disabled = false, children, class: className, onclick, onkeydown, ...rest
	}: Omit<HTMLButtonAttributes, 'value' | 'type' | 'role' | 'aria-checked' | 'tabindex'> & {
		value: string;
	} = $props();

	const switcher = useSwitcher();
	const checked = $derived(!disabled && switcher.selected === value);
	const unavailable = $derived(disabled || switcher.disabled);
</script>

<button
	{...rest}
	type="button"
	role="radio"
	class={['loaf-button', { 'loaf-active': checked, 'loaf-disabled': unavailable }, className]}
	{value}
	data-switcher-item=""
	data-switcher-disabled={disabled || undefined}
	aria-checked={checked}
	tabindex={!unavailable && switcher.tabStop === value ? 0 : -1}
	disabled={unavailable}
	onclick={(event) => {
		onclick?.(event);
		if (!event.defaultPrevented) switcher.choose(value);
	}}
	onkeydown={(event) => {
		onkeydown?.(event);
		if (!event.defaultPrevented) switcher.navigate(event, value);
	}}
>
	{@render children?.()}
</button>
