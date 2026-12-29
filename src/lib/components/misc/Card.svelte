<script lang="ts">
	import DOMPurify from 'dompurify';
	import { onMount, type Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import URLButton from '../inputs-and-buttons/URLButton.svelte';

	type CardVariant = 'flat' | 'bordered' | 'elevated' | 'ghost';

	interface Props {
		variant?: CardVariant;
		onclick?: (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => void;
		children?: Snippet;
		icon?: Snippet | string;
		href?: string;
		target?: HTMLAnchorAttributes['target'];
		rel?: HTMLAnchorAttributes['rel'];
		displayUrl?: string;
		title?: string;
		description?: string;
		imageSrc?: string;
		bannerSrc?: string;
		subtitle?: string;
		padded?: boolean;
		class?: string;
		style?: string;
	}

	let {
		variant = 'flat',
		padded = true,
		onclick,
		children,
		icon,
		href,
		target,
		rel,
		displayUrl,
		title,
		description,
		imageSrc,
		bannerSrc,
		subtitle,
		class: className = '',
		style
	}: Props = $props();

	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

{#snippet cardContents()}
	{#if bannerSrc}
		<div class="banner-container">
			<div class="banner" style:background-image={`url(${bannerSrc})`}></div>
		</div>
	{/if}

	<div class="card-content" class:pad={padded}>
		{#if href && displayUrl && title}
			<URLButton {href} {displayUrl} label={title} {imageSrc} />
		{/if}

		{#if icon || title || subtitle || description}
			<div class="card-header">
				{#if icon}
					<div class="card-icon">
						{#if typeof icon === 'string'}
							{#if mounted}
								<!-- eslint-disable-next-line svelte/no-at-html-tags -- DOMPurify sanitizes icon markup before rendering. -->
								{@html DOMPurify.sanitize(icon)}
							{/if}
						{:else}
							{@render icon()}
						{/if}
					</div>
				{/if}

				{#if title || subtitle || description}
					<div class="card-text">
						{#if title}<h3>{title}</h3>{/if}
						{#if subtitle}<div class="loaf-subtext">{subtitle}</div>{/if}
						{#if description}<div class="card-description">{description}</div>{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#if children}
			{@render children()}
		{/if}
	</div>
{/snippet}

{#if onclick}
	<button
		type="button"
		class="card {variant} interactive {className}"
		{style}
		aria-label={title}
		{onclick}
	>
		{@render cardContents()}
	</button>
{:else if href}
	<a class="card {variant} interactive {className}" {style} {href} {target} {rel} aria-label={title}>
		{@render cardContents()}
	</a>
{:else}
	<div class="card {variant} {className}" {style}>
		{@render cardContents()}
	</div>
{/if}

<style>
	.card {
		display: block;
		width: 100%;
		overflow: hidden;
		border-radius: var(--loaf-panel-radius);
		color: var(--loaf-text);
		font: inherit;
		text-align: left;
		padding: 0;
		transition:
		    transform var(--loaf-duration-press) var(--loaf-ease-fluid),
			background-color var(--loaf-duration-hover) var(--loaf-ease-out),
			background-image var(--loaf-duration-hover) var(--loaf-ease-out),

			border-color var(--loaf-duration-hover) var(--loaf-ease-out),
			box-shadow var(--loaf-duration-hover) var(--loaf-ease-out);
	}

	.card-content.pad {
		padding: var(--loaf-panel-padding);
	}

	a.card {
		text-decoration: none;
	}

	.banner-container {
		width: 100%;
		height: 9.375rem;
		overflow: hidden;
	}

	.banner {
		width: 100%;
		height: 100%;
		background-position: center;
		background-repeat: no-repeat;
		background-size: cover;
		transform: scale(1);
		transition: transform var(--loaf-duration-glide) var(--loaf-ease-out);
	}

	.card.flat {
		background: var(--loaf-card-bg);
		border: none;
		box-shadow: none;
	}

	.card.bordered {
		background: var(--loaf-card-bg);
		border: var(--loaf-border-width-strong) solid var(--loaf-card-stroke);
		box-shadow: var(--loaf-sheen)
	}



	.card.ghost {
		background: transparent;
		border: var(--loaf-border-width-strong) dashed color-mix(in srgb, var(--loaf-text) 28%, transparent);
	}

	.card.elevated {
		background: var(--loaf-card-bg);
		border: var(--loaf-border-width) solid var(--loaf-card-stroke);
		box-shadow: var(--loaf-sheen), var(--loaf-card-shadow);
	}

	.card.interactive {
		cursor: pointer;
	}

	@media (hover: hover) {
 .card.interactive:hover {
    background-color: color-mix(in srgb, var(--loaf-card-bg), var(--loaf-hover-overlay));
  }

		.card.interactive:hover .banner {
			transform: scale(1.08);
		}

		.card.interactive.elevated:hover {
			box-shadow: var(--loaf-sheen), var(--loaf-shadow-lg);
		}
	}

	.card.interactive:active {
  background-color: color-mix(in srgb, var(--loaf-card-bg), var(--loaf-press-overlay));
  transform: scale(var(--loaf-press-scale));
	}

	.card-header {
		display: flex;
		align-items: center;
		gap: var(--loaf-gap-group);
		margin-bottom: var(--loaf-spacing-sm);

	}

	.card-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: var(--loaf-icon-size-lg);
		height: var(--loaf-icon-size-lg);
		margin-top: var(--loaf-spacing-2xs);
	}

	.card-icon :global(svg) {
		width: 100%;
		height: 100%;
	}

	.card-text {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
	}

	.card-text > h3 {
		margin: 0;
		font-size: var(--loaf-font-size-md);
	}

	.card-description {
		font-size: var(--loaf-font-size-sm);
	}

</style>
