<script module lang="ts">
	export interface SectionLink {
		label: string;
		href?: string;
		children?: SectionLink[];
		collapsible?: boolean;
		open?: boolean;
	}
</script>

<script lang="ts">
	import ChevronDown from '../icons/chevron-down.svelte';
	let {
		items,
		currentPath = '',
		label = 'Section navigation',
		class: className = '',
		style
	}: {
		items: SectionLink[];
		currentPath?: string;
		label?: string;
		class?: string;
		style?: string;
	} = $props();
	const normalize = (path: string) => path.replace(/\/$/, '') || '/';
	const isCurrent = (href?: string) => !!href && normalize(href) === normalize(currentPath);
	const containsCurrent = (item: SectionLink): boolean =>
		isCurrent(item.href) || (item.children?.some(containsCurrent) ?? false);
</script>

{#snippet links(entries: SectionLink[])}
	<ul class="sub-nav__list">
		{#each entries as item (item.label)}
			<li class="sub-nav__item">
				{#if item.children?.length && item.collapsible}
					<details class="sub-nav__group" open={item.open ?? containsCurrent(item)}>
						<summary class="sub-nav__summary"><span>{item.label}</span><ChevronDown /></summary>
						{#if item.href}<a
								class="sub-nav__link"
								href={item.href}
								aria-current={isCurrent(item.href) ? 'page' : undefined}>Overview</a
							>{/if}
						{@render links(item.children)}
					</details>
				{:else}
					{#if item.href}
						<a
							class="sub-nav__link"
							href={item.href}
							aria-current={isCurrent(item.href) ? 'page' : undefined}>{item.label}</a
						>
					{:else}<span class="sub-nav__label">{item.label}</span>{/if}
					{#if item.children?.length}{@render links(item.children)}{/if}
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<nav class="sub-nav loaf-paragraph-text {className}" {style} aria-label={label}>
	{@render links(items)}
</nav>

<style>
	.sub-nav {
		font-size: var(--loaf-font-size-sm);
		overflow-x: hidden;
		overflow-y: auto;
		scrollbar-width: none;
		line-height: var(--loaf-line-height-readable, var(--loaf-readable-line-height));
	}
	.sub-nav::-webkit-scrollbar {
		display: none;
	}
	.sub-nav .sub-nav__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-2xs);
	}
	.sub-nav__item {
		padding: 0;
	}
	.sub-nav__item > .sub-nav__list,
	.sub-nav__group > .sub-nav__list {
		border-inline-start: 2px solid var(--loaf-border-color);
	}
	.sub-nav__link,
	.sub-nav__label,
	.sub-nav__summary {
		display: block;
		padding: 0.3rem 0.5rem;
		border-radius: var(--loaf-radius-sm);
		overflow-wrap: anywhere;
		transition:
			background-color var(--loaf-duration-hover) var(--loaf-ease-out),
			color var(--loaf-duration-hover) var(--loaf-ease-out);

	}
	.sub-nav__link {
		color: var(--loaf-text);
		padding: 0.3rem 1rem;

		text-decoration: none;
	}
	.sub-nav__link[aria-current='page'] {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));
	}
	.sub-nav__label,
	.sub-nav__summary {
		font-weight: var(--loaf-font-weight-bold);
		font-size: var(--loaf-font-size-sm);
		color: var(--loaf-text-muted);
	}
	.sub-nav__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--loaf-spacing-sm);
		cursor: pointer;
		list-style: none;
	}

	.sub-nav__summary::-webkit-details-marker {
		display: none;
	}
	.sub-nav__label,
	.sub-nav__summary {
		padding-inline: 0;
		padding-left: 1rem;
	}
	.sub-nav__summary :global(svg) {
		flex-shrink: 0;
		transform: rotate(-90deg);
		transition: transform var(--loaf-duration-hover) var(--loaf-ease-fluid);
	}
	.sub-nav__group[open] > .sub-nav__summary :global(svg) {
		transform: rotate(0);
	}
	@media (pointer: coarse) {
		.sub-nav__link,
		.sub-nav__summary {
			min-height: var(--loaf-touch-target);
			display: flex;
			align-items: center;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sub-nav__summary :global(svg) {
			transition: none;
		}
	}
	.sub-nav__link:focus-visible,
	.sub-nav__summary:focus-visible {
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: calc(-1 * var(--loaf-focus-width));
	}
	@media (hover: hover) {
		.sub-nav__link:hover:not([aria-current]) {
			background: var(--loaf-hover-overlay);
		}
	}
	a:hover {
		filter: none;
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.sub-nav__link[aria-current='page'] {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
