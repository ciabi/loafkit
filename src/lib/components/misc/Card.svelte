<script lang="ts">
	import type { Snippet } from 'svelte';
	import URLButton from '../inputs-and-buttons/URLButton.svelte';

	type CardVariant = 'flat' | 'bordered' | 'elevated' | 'ghost';

	interface Props {
		variant?: CardVariant;
		onclick?: (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => void;
		children?: Snippet;
		url?: string;
		urlshort?: string;
		name?: string;
		description?: string;
		img?: string;
		banner?: string;
		tiny?: string;
		pad?: boolean;
		class?: string;
		style?: string;
	}

	let {
		variant = 'flat',
		pad = true,
		onclick,
		children,
		url,
		urlshort,
		name,
		description,
		img,
		banner,
		tiny,
		class: className = '',
		style
	}: Props = $props();
</script>

{#snippet cardContents()}
	{#if banner}
		<div class="banner-container">
			<div class="banner" style:background-image={`url(${banner})`}></div>
		</div>
	{/if}

	<div class="card-content" class:pad>
		{#if url && urlshort && name}
			<URLButton {url} {urlshort} {name} {img} />
		{/if}

		{#if name || tiny || description}
			<div class="card-text">
				{#if name}<h2>{name}</h2>{/if}
				{#if tiny}<div class="subtext tiny">{tiny}</div>{/if}
				{#if description}<div class="card-description">{description}</div>{/if}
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
		aria-label={name}
		{onclick}
	>
		{@render cardContents()}
	</button>
{:else if url}
	<a class="card {variant} interactive {className}" {style} href={url} aria-label={name}>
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
		border-radius: var(--loaf-radius-lg);
		color: var(--loaf-text);
		font: inherit;
		text-align: left;
		padding: 0;
		transition: all 0.2s ease;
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
		transition: transform 0.45s ease;
	}

	.card.flat {
		background: var(--loaf-card);
		border: none;
		box-shadow: none;
	}

	.card.bordered {
		background: var(--loaf-card);
		border: 0.1875rem solid var(--loaf-card-stroke);
	}

	.card.elevated {
		background: var(--loaf-card);
		border: 0.0625rem solid var(--loaf-card-stroke);
		box-shadow: var(--loaf-card-box-shadow);
	}

	.card.ghost {
		background: transparent;
		border: 0.125rem dashed color-mix(in srgb, var(--loaf-text) 28%, transparent);
	}

	.card.interactive {
		cursor: pointer;
	}

	.card.interactive:active {
		filter: none;
	}

	@media (hover: hover) {
		.card.interactive:hover {
			filter: none;
		}

		.card.interactive:hover .banner {
			transform: scale(1.08);
		}

		.card.interactive.elevated:hover {
			box-shadow: var(--loaf-shadow-lg);
		}
	}
	.card-content {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.card-content.pad {
		padding: 0.75rem 1rem;
	}
	.card-text {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.card-text > h2 {
		margin: 0;
		padding-bottom: 0.25rem;
		border-bottom: 0.0938rem solid var(--loaf-border-color);
	}

	.card-description {
		font-size: 0.9375rem;
	}

	.tiny {
		font-size: 0.75rem;
	}
</style>
