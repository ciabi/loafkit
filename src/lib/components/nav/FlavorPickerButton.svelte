<script lang="ts">
	import type { Component, ComponentType } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import IceCream from '../icons/ice-cream.svelte';
	let { Icon, iconSrc, ...rest }: HTMLButtonAttributes & { Icon?: Component | ComponentType; iconSrc?: string } = $props();
</script>

<button
	class="flavor-picker-button"
	class:loaf-disabled={!!rest.disabled}
	type="button"
	aria-label="choose a flavor"
	{...rest}
>
	<div class="icon-holder">
		{#if Icon}
			<Icon />
		{:else if iconSrc}
			<img src={iconSrc} alt="" />
		{:else}
			<IceCream />
		{/if}
	</div>
</button>

<style>
	.flavor-picker-button {
		pointer-events: all;
		background-color: var(--loaf-surface);
		padding: 7px;
		border-radius: var(--loaf-radius-pill);
		box-shadow: var(--loaf-elevation-raised);

		transition: transform var(--loaf-duration-hover) var(--loaf-ease-out);

		min-inline-size: var(--loaf-touch-target);
		min-block-size: var(--loaf-touch-target);
	}

	@media (hover: hover) {
		.flavor-picker-button:hover {
			transform: translateY(calc(-1 * var(--loaf-hover-lift)));
			background-color: var(--loaf-surface);

		}
	}
	.flavor-picker-button:active {
		transform: scale(var(--loaf-press-scale));
	}
	.icon-holder {
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--loaf-icon-size-lg);
		height: var(--loaf-icon-size-lg);
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-circle);
		pointer-events: all;
	}
	.icon-holder img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
</style>
