<script lang="ts">
	import type { Snippet } from 'svelte';
	import Card from './Card.svelte';

	let {
		variant = 'info',
		title,
		icon,
		children
	}: {
		variant?: 'info' | 'tip' | 'warning' | 'danger';
		title?: string;
		icon?: Snippet;
		children?: Snippet;
	} = $props();
	const colors = {
		info: 'var(--loaf-info)',
		tip: 'var(--loaf-success)',
		warning: 'var(--loaf-warning)',
		danger: 'var(--loaf-error)'
	};
	const labels = {
		info: 'note',
		tip: 'tip',
		warning: 'warning',
		danger: 'error'
	};
	const tint = $derived(variant === 'warning' || variant === 'danger' ? '12%' : '7%');
</script>

<Card
	variant="bordered"
	class="callout loaf-paragraph-text"
	style={`--callout-color: ${colors[variant]}; background: color-mix(in srgb, ${colors[variant]} ${tint}, var(--loaf-surface)); color: var(--loaf-text); border-inline-start-color: ${colors[variant]}; border-inline-start-width: ${variant === 'warning' || variant === 'danger' ? '0.4375rem' : '0.375rem'}`}
>
	<div class="callout__title">
		{#if icon}
			<span class="callout__icon" aria-hidden="true">{@render icon()}</span>
		{:else}
			<span class="callout__icon" aria-hidden="true">
				{#if variant === 'info'}
					<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></svg>
				{:else if variant === 'tip'}
					<svg viewBox="0 0 24 24" fill="none"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></svg>
				{:else if variant === 'warning'}
					<svg viewBox="0 0 24 24" fill="none"><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v5m0 3h.01" /></svg>
				{:else}
					<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>
				{/if}
			</span>
		{/if}
		<strong>{title ?? labels[variant]}</strong>
	</div>
	{#if children}{@render children()}{/if}
</Card>

<style>
	:global(.callout) {
		margin-block: var(--loaf-spacing-lg);
		line-height: var(--loaf-line-height-normal);
	}

	.callout__title {
		display: flex;
		align-items: center;
		gap: var(--loaf-spacing-xs);
	}

	.callout__icon {
		color: var(--callout-color);
		flex: none;
	}

	.callout__icon :global(svg) {
		width: var(--loaf-icon-size-inline);
		height: var(--loaf-icon-size-inline);
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
