<script lang="ts" module>
	export type PaginationLink = { href: string; label: string; 'aria-label'?: string };
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import ArrowLeft from '../icons/arrow-left.svelte';
	import ArrowRight from '../icons/arrow-right.svelte';

	type Props = Omit<SvelteHTMLElements['nav'], 'aria-label' | 'children'> & {
		label: string;
		previous?: PaginationLink;
		next?: PaginationLink;
		sticky?: boolean;
		children?: Snippet;
	};

	let {
		label,
		previous,
		next,
		sticky = false,
		children,
		class: className,
		...rest
	}: Props = $props();
</script>

{#snippet pageLink(link: PaginationLink, rel: 'prev' | 'next')}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- Destinations are supplied by the consumer. -->
	<a class="loaf-button loaf-elevated" href={link.href} {rel} aria-label={link['aria-label']}>
		{#if rel === 'prev'}<ArrowLeft />{/if}
		<span>{link.label}</span>
		{#if rel === 'next'}<ArrowRight />{/if}
	</a>
{/snippet}

{#if previous || next || children}
	<nav
		{...rest}
		class={['pagination', { 'pagination--sticky': sticky }, className]}
		aria-label={label}
	>
		{#if previous}{@render pageLink(previous, 'prev')}{/if}
		{#if children}
			<div class="pagination__center">{@render children()}</div>
		{/if}
		{#if next}{@render pageLink(next, 'next')}{/if}
	</nav>
{/if}

<style>
	.pagination {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--loaf-spacing-sm);
		margin-top: var(--loaf-spacing-xl);
		padding: var(--loaf-spacing-sm);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-shadow-lg);
	}

	.pagination--sticky {
		position: sticky;
		bottom: 1rem;
		z-index: 2;
	}

	.pagination > a {
		min-width: 0;
		min-height: 2.75rem;
		max-width: 100%;
	}

	.pagination > a[rel='next'] {
		margin-inline-start: auto;
	}

	.pagination > a > span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.pagination > a > :global(svg) {
		flex-shrink: 0;
	}

	.pagination__center {
		min-width: 0;
		flex: 1;
	}

	@media (max-width: 850px) {
		.pagination--sticky {
			bottom: max(0.5rem, var(--loaf-safe-area-bottom, 0px));
		}
	}
</style>
