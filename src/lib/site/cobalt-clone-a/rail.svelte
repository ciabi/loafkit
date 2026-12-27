<script lang="ts">
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import ShuffleIcon from '@iconify-svelte/hugeicons/shuffle-square';
	import SettingsIcon from '@iconify-svelte/hugeicons/settings-01';
	import HeartIcon from '@iconify-svelte/hugeicons/heart';
	import ArrowUpIcon from '@iconify-svelte/hugeicons/arrow-up-01';
	import InformationIcon from '@iconify-svelte/hugeicons/information-circle';
	import type { Route } from './model';

	let { route, onselect }: { route: Route; onselect: (route: Route) => void } = $props();

	const items: Array<{ id: Route; label: string; icon: typeof DownloadIcon; beta?: boolean }> = [
		{ id: 'save', label: 'save', icon: DownloadIcon },
		{ id: 'remux', label: 'β remux', icon: ShuffleIcon, beta: true },
		{ id: 'settings', label: 'settings', icon: SettingsIcon },
		{ id: 'donate', label: 'donate', icon: HeartIcon },
		{ id: 'updates', label: 'updates', icon: ArrowUpIcon },
		{ id: 'about', label: 'about', icon: InformationIcon }
	];
</script>

<nav class="rail" aria-label="example sections">
	{#each items as item (item.id)}
		<button
			type="button"
			class="item"
			class:active={route === item.id}
			aria-current={route === item.id ? 'page' : undefined}
			title={item.beta ? 'beta' : undefined}
			onclick={() => onselect(item.id)}
		>
			<span class="item__icon" aria-hidden="true">
				<item.icon />
			</span>
			<span class="item__label">{item.label}</span>
		</button>
	{/each}
</nav>

<style>
	.rail {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 8px;
		background: var(--loaf-nav-bg);
		border-right: 1px solid var(--loaf-border-color);
	}

	.item {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 2px;
		width: 100%;
		height: 59px;
		padding: 4px 6px;
		border: 0;
		border-radius: var(--loaf-radius-md);
		background: transparent;
		color: var(--loaf-text);
		font: inherit;
		font-size: 11px;
		font-weight: 400;
		line-height: 1.1;
		cursor: pointer;
		transition: background-color 120ms ease, color 120ms ease;
	}

	.item__icon {
		display: inline-flex;
		color: var(--loaf-nav-highlight);
		transition: color 120ms ease;
	}

	.item__icon :global(svg) {
		width: 20px;
		height: 20px;
	}

	.item:hover {
		background: var(--loaf-nav-bg-hover, var(--loaf-nav-hover-bg));
	}

	.item.active {
		background: var(--loaf-text);
		color: var(--loaf-surface);
	}

	.item.active .item__icon {
		color: var(--loaf-surface);
	}

	.item:focus-visible {
		outline: 2px solid var(--loaf-focus-ring);
		outline-offset: 2px;
	}

	@media (max-width: 640px) {
		.rail {
			flex-direction: row;
			gap: 0;
			padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px));
			border-right: 0;
			border-bottom: 1px solid var(--loaf-border-color);
		}

		.item {
			flex: 1 1 0;
		 min-width: 0;
		 height: 48px;
		 padding: 2px 2px;
			font-size: 10px;
		}

		.item__icon :global(svg) {
			width: 18px;
			height: 18px;
		}
	}
</style>