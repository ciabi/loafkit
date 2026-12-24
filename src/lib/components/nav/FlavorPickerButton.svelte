<script lang="ts">
	import type { Component } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import IceCream from '../icons/ice-cream.svelte';
	let { Icon, iconSrc, ...rest }: HTMLButtonAttributes & { Icon?: Component; iconSrc?: string } = $props();
</script>

<button
	class="flavor-picker-button"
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
		background: var(--loaf-surface);
		padding: 7px;
		border-radius: 30px;
		filter: drop-shadow(0 0 3px var(--loaf-button-stroke));

		transition: transform 0.2s;

		will-change: transform;
	}

	@media (hover: hover) {
		.flavor-picker-button:hover {
			transform: scale(1.1);
		}
	}
	.flavor-picker-button:active {
		transform: scale(0.9);
	}
	.icon-holder {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 25px;
		height: 25px;
		background: var(--loaf-surface-secondary);
		border-radius: 50%;
		pointer-events: all;
	}
	.icon-holder img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
</style>
