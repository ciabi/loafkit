<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		open = false,
		onopenchange = () => {},
		label,
		trigger,
		children,
		align = 'start'
	}: {
		open?: boolean;
		onopenchange: (open: boolean) => void;
		label: string;
		trigger: Snippet;
		children: Snippet;
		align?: 'start' | 'end';
	} = $props();

	let root: HTMLElement | undefined = $state();

	function close() {
		if (open) onopenchange(false);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') close();
	}

	function onpointerdown(event: PointerEvent) {
		if (!root?.contains(event.target as Node)) close();
	}

	$effect(() => {
		if (!open) return;
		document.addEventListener('keydown', onkeydown);
		document.addEventListener('pointerdown', onpointerdown);
		return () => {
			document.removeEventListener('keydown', onkeydown);
			document.removeEventListener('pointerdown', onpointerdown);
		};
	});
</script>

<div class="popover" bind:this={root} data-align={align}>
	<button
		type="button"
		class="popover__trigger"
		aria-expanded={open}
		aria-controls={open ? `${label}-panel` : undefined}
		onclick={() => onopenchange(!open)}
	>
		{@render trigger()}
	</button>
	{#if open}
		<div class="popover__panel" id={`${label}-panel`}>
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.popover {
		position: relative;
	}

	.popover__trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.375rem 0.625rem;
		border: 0;
		border-radius: var(--loaf-radius-pill);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1.2;
		cursor: pointer;
	}

	.popover__trigger:hover {
		background: var(--loaf-nav-bg-hover, var(--loaf-nav-hover-bg));
	}

	.popover__trigger:focus-visible {
		outline: 2px solid var(--loaf-focus-ring);
		outline-offset: 2px;
	}

	.popover__trigger[aria-expanded='true'] {
		background: var(--loaf-nav-bg-hover, var(--loaf-nav-hover-bg));
	}

	.popover__panel {
		position: absolute;
		top: calc(100% + 0.375rem);
		z-index: 30;
		width: min(22rem, calc(100vw - 2rem));
		max-height: min(26rem, 70vh);
		overflow: auto;
		padding: var(--loaf-popup-padding);
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-shadow-md);
	}

	.popover[data-align='end'] .popover__panel {
		right: 0;
		left: auto;
	}

	@media (prefers-reduced-motion: reduce) {
		.popover__panel {
			animation: none;
		}
	}
</style>