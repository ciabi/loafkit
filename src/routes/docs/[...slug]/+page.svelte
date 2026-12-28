<script lang="ts">
	import { resolve } from '$app/paths';
	import DocsSearch from '../../../docs/presentation/docs-search.svelte';
	import SubNav from '$components/nav/SubNav.svelte';
	import Popover from '$lib/components/misc/Popover.svelte';
	import Link from '$lib/components/misc/Link.svelte';
	import Tags from '$lib/components/misc/Tags.svelte';
	import ChevronDown from '$lib/components/icons/chevron-down.svelte';
	import ChevronLeft from '$lib/components/icons/arrow-left.svelte';
	import ChevronRight from '$lib/components/icons/arrow-right.svelte';
	import { documents, sectionLinks, sectionTitle } from '../../../docs';
	import { onMount, tick } from 'svelte';
	import OnThisPage from '$components/nav/OnThisPage.svelte';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let indexOpen = $state(false);
	let tocOpen = $state(false);
	let reading = $state<HTMLDivElement>();
	let scroller = $state<HTMLElement | null>(null);
	const Content = $derived(data.Content);
	const toc = $derived(
		data.doc.headings.filter((heading) => heading.depth > 1 && heading.depth < 4)
	);
	const sectionEntry = $derived(documents.find((doc) => doc.section === data.doc.section));
	function readingViewport() {
		if (!scroller) return { top: 0, bottom: window.innerHeight };
		const viewport = scroller.getBoundingClientRect();
		let top = Math.max(0, viewport.top + scroller.clientTop);
		let bottom = Math.min(
			window.innerHeight,
			viewport.top + scroller.clientTop + scroller.clientHeight
		);
		const topbar = reading?.querySelector<HTMLElement>('.docs__topbar');
		if (topbar && getComputedStyle(topbar).position === 'sticky') {
			const bar = topbar.getBoundingClientRect();
			if (bar.top <= top + 1) top = Math.max(top, bar.bottom);
		}
		const pagination = reading?.querySelector<HTMLElement>('.docs__pagination');
		if (pagination) {
			const footer = pagination.getBoundingClientRect();
			if (footer.top < bottom && footer.bottom > top) bottom = footer.top;
		}
		return { top, bottom };
	}
	onMount(() => { scroller = document.getElementById('loaf'); });
	afterNavigate(async () => {
		indexOpen = false;
		tocOpen = false;
		await tick();
		if (!page.url.hash) document.getElementById('loaf')?.scrollTo({ top: 0, behavior: 'instant' });
	});
</script>

<svelte:head>
	<title>{data.doc.title} | Loafkit UI</title>
	<meta name="description" content={data.doc.description} />
	<meta property="og:title" content={`${data.doc.title} | Loafkit UI`} />
	<meta property="og:description" content={data.doc.description} />
	<meta property="og:type" content="article" />
	<meta
		property="og:url"
		content={page.url.origin +
			(data.doc.canonical ? `/docs/${data.doc.canonical}/` : data.doc.href)}
	/>
	<meta property="og:image" content={page.url.origin + '/favicon/favicon-96x96.png'} />
	<meta name="twitter:card" content="summary" />
	<link
		rel="canonical"
		href={page.url.origin + (data.doc.canonical ? `/docs/${data.doc.canonical}/` : data.doc.href)}
	/>
</svelte:head>

{#snippet contents()}
	<OnThisPage headings={toc} scrollContainer={scroller} content={reading} viewport={readingViewport} onNavigate={() => { tocOpen = false; indexOpen = false; }} />
{/snippet}

<div class="docs">
	<a class="docs__skip" href="#guide-content">skip section navigation</a>
	<aside class="docs__sidebar">
		<SubNav items={sectionLinks} currentPath={data.doc.href} label="Documentation" />
	</aside>
	<div class="docs__reading" bind:this={reading}>
		<div class="docs__topbar">
			<div class="docs__mobile-nav">
				<button
					class="docs__index-toggle"
					aria-expanded={indexOpen}
					aria-controls="docs-index-popover"
					onclick={() => {
						indexOpen = !indexOpen;
						tocOpen = false;
					}}><ChevronDown />index</button
				>
				<Popover
					id="docs-index"
					expanded={indexOpen}
					class="docs__index-panel"
					style="max-width: 22rem"
					onDismiss={() => (indexOpen = false)}
				>
					<SubNav
						items={sectionLinks}
						currentPath={data.doc.href}
						label="Documentation on mobile"
					/>
				</Popover>
			</div>
			<nav class="docs__breadcrumbs" aria-label="breadcrumb">
				<ol>
					<li><a href={resolve('docs/introduction/')}><Tags tags={[{ name: 'docs' }]} /></a></li>
					<li>
							<a href={resolve((sectionEntry?.href ?? '/docs/').slice(1) as `docs/${string}`)}
								><Tags tags={[{ name: sectionTitle(data.doc.section) }]} /></a
							>
						</li>
					<li aria-current="page"><Tags tags={[{ name: data.doc.title }]} /></li>
				</ol>
			</nav>
		</div>
		<main id="guide-content" tabindex="-1" class="docs__article">
			{#key data.doc.slug}<Content />{/key}
		</main>
		<footer class="docs__footer">
			<Link
				href={`https://github.com/ciabi/loafkit/edit/main/src/docs/content/${data.doc.slug}.svx`}
				>edit this page on github</Link
			>
			<span>made with love by <a href="https://ciabi.dev">ciabi</a></span>
		</footer>
		<nav class="docs__pagination" aria-label="previous and next guides">
			{#if data.previous}<a
					class="loaf-button loaf-elevated"
					href={resolve(data.previous.href.slice(1) as `docs/${string}`)}
					rel="prev"
					aria-label={`Previous guide: ${data.previous.title}`}
					><ChevronLeft /><span>{data.previous.title}</span></a
				>{/if}
			<div class="docs__pagination-search"><DocsSearch entries={data.searchEntries} /></div>
			{#if data.next}<a
					class="loaf-button loaf-elevated docs__next"
					href={resolve(data.next.href.slice(1) as `docs/${string}`)}
					rel="next"
					aria-label={`Next guide: ${data.next.title}`}
					><span>{data.next.title}</span><ChevronRight /></a
				>{/if}
		</nav>
	</div>
	<aside class="docs__toc">
		{@render contents()}
	</aside>
</div>

<div class="docs__side-toc">
	<button
		class="docs__toc-toggle"
		aria-label="on this page"
		aria-expanded={tocOpen}
		aria-controls="docs-toc-panel-popover"
		onclick={() => {
			tocOpen = !tocOpen;
			indexOpen = false;
		}}><ChevronLeft /></button
	>
	<Popover
		id="docs-toc-panel"
		class="docs__toc-panel"
		expanded={tocOpen}
		onDismiss={() => (tocOpen = false)}
	>
		{@render contents()}
	</Popover>
</div>

<style>
	:global(#loaf:has(.docs)) {
		scroll-padding-block: 8rem 6rem;
	}
	.docs {
		--docs-sidebar-width: 15rem;
		display: grid;
		grid-template-columns: minmax(calc(var(--docs-sidebar-width) + 1.5rem), 1fr) minmax(0, 48rem) minmax(12rem, 1fr);
		gap: 2rem;
		padding-inline-end: 1.5rem;
		align-items: start;
	}
	.docs__toc {
		position: sticky;
		top: 1rem;
		width: 12rem;
		max-height: calc(100dvh - 2rem);
		margin-block-start: 2rem;
		overflow-y: auto;
	}
	.docs__sidebar {
	top: 0;
		position: sticky;
		padding: var(--loaf-spacing-sm);
		display: flex;
		flex-direction: column;
		width: var(--docs-sidebar-width);
		height: 100vh;
		background-color: var(--loaf-nav-bg);
	}
	.docs__sidebar :global(.sub-nav) {
		padding: var(--loaf-spacing-xl) var(--loaf-spacing-sm);
		overscroll-behavior-y: contain;
	}
	/* Keep the rail readable when its background differs from the article surface. */
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.docs__sidebar {
			--loaf-text: oklch(from var(--loaf-nav-bg) clamp(0, sign(0.7 - l), 1) 0 0 / 1);
			--loaf-text-muted: color-mix(in srgb, var(--loaf-text) var(--loaf-text-muted-strength), transparent);
		}
	}
	.docs__reading {
		container: docs-reading / inline-size;
		margin-block: 2rem 4rem;
	}
	.docs__reading,
	.docs__article {
		font-size: var(--loaf-body-font-size);
		font-weight: var(--loaf-body-font-weight);
		line-height: var(--loaf-line-height-readable);
		min-width: 0;
	}
	.docs__article {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		overflow-wrap: anywhere;
	}
	.docs__article :global(> *) {
		margin-block: 0;
	}
	.docs__article :global(.docs-table) {
		max-width: 100%;
		overflow-x: auto;
	}
	.docs__article :global(.docs-table table) {
		min-width: 36rem;
		overflow-wrap: normal;
	}
	.docs__article :global(.docs-table code) {
		white-space: nowrap;
	}
	.docs__article :global(> h1[id]),
	.docs__article :global(> h2[id]),
	.docs__article :global(> h3[id]) {
		scroll-margin-block: 8rem 6rem;
		letter-spacing: 0;
		border-bottom: 0.0938rem solid var(--loaf-border-color);
	}
	.docs__article :global(> h2[id]),
	.docs__article :global(> h3[id]) {
		margin-top: 1.25rem;
	}
	.docs__article :global(> h1[id] a),
	.docs__article :global(> h2[id] a),
	.docs__article :global(> h3[id] a) {
		color: inherit;
		text-decoration: none;
	}
	.docs__article :global(> h1[id] a:hover),
	.docs__article :global(> h2[id] a:hover),
	.docs__article :global(> h3[id] a:hover) {
		text-decoration: underline;
	}
	.docs__article :global(> ul),
	.docs__article :global(> ol) {
		padding-inline-start: 1.875rem;
	}
	.docs__topbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1.5rem;
	}
	.docs__breadcrumbs ol {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.375rem;
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.docs__breadcrumbs li {
		min-width: 0;
		padding: 0;
		overflow-wrap: anywhere;
	}
	.docs__breadcrumbs a {
		text-decoration: none;
		display: block;
		border-radius: var(--loaf-radius-md);
	}
	.docs__footer {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-top: 3rem;
		border-top: 1px solid var(--loaf-border-color);
		padding-top: 1rem;
	}
	.docs__pagination {
		position: sticky;
		bottom: 1rem;
		z-index: 2;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
		margin-top: 1.5rem;
		padding: 0.5rem;
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-shadow-lg);
	}
	.docs__pagination a {
		min-width: 0;
		max-width: 100%;
	}
	.docs__pagination a[rel='prev'] {
		grid-column: 1;
		justify-self: start;
	}
	.docs__pagination a[rel='next'] {
		grid-column: 3;
		justify-self: end;
	}
	.docs__pagination-search {
		grid-column: 2;
		min-width: 0;
		flex: 1;
	}
	.docs__pagination-search > :global(button) {
		max-width: 100%;
		width: 100%;
		min-height: 2.75rem;
		white-space: nowrap;
	}
	.docs__pagination span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.docs__pagination :global(svg) {
		flex-shrink: 0;
	}
	.docs__next {
		margin-inline-start: 0;

	}
	@container docs-reading (max-width: 30rem) {
		.docs__pagination > a {
			display: none;
		}

		.docs__pagination {
		    justify-content: center;
		}

		.docs__pagination-search {
		 flex: 1;
		}
	}
	.docs__toc,
	.docs__side-toc {
		font-size: 0.95rem;
		line-height: 1.4;
	}
	.docs__mobile-nav,
	.docs__side-toc {
		display: none;
	}
	:global(.popover-container.docs__index-panel),
	:global(.popover-container.docs__toc-panel) {
		position: absolute;
		z-index: 5;
		padding: 0.75rem;
	}
	:global(.popover-container.docs__toc-panel) {
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	:global(.popover-container.docs__index-panel) {
		transform-origin: top left;
	}
	:global(.popover-container.docs__index-panel > .sub-nav) {
		overscroll-behavior-y: contain;
	}
	.docs__index-toggle :global(svg) {
		transition: transform 200ms var(--loaf-ease-fluid);
	}
	.docs__index-toggle[aria-expanded='true'] :global(svg) {
		transform: rotate(180deg);
	}
	.docs__skip {
		position: absolute;
		top: -10rem;
		z-index: 6;
		background: var(--loaf-surface);
		padding: 0.5rem;
	}
	.docs__skip:focus {
		top: 1rem;
	}
	@media (max-width: 1200px) {
		.docs {
			--docs-sidebar-width: 13rem;
			grid-template-columns: calc(var(--docs-sidebar-width) + 1.5rem) minmax(0, 1fr);
		}
		.docs__toc {
			display: none;
		}
		:global(.popover-container.docs__toc-panel) {
			right: calc(100% + 0.25rem);
			top: 0;
			width: min(17rem, calc(100vw - 9rem));
			max-width: none;
			max-height: min(24rem, 48dvh);
		}
		.docs__side-toc {
			display: block;
			position: fixed;
			right: var(--loaf-safe-area-right);
			top: calc(40% - 3rem);
			z-index: 4;
		}
		.docs__toc-toggle {
			margin-top: 3rem;
			flex-shrink: 0;
			min-width: 2.75rem;
			min-height: 2.75rem;
			border-radius: var(--loaf-radius-md) 0 0 var(--loaf-radius-md);
		}
		.docs__toc-toggle :global(svg) {
			transition: transform 200ms var(--loaf-ease-fluid);
		}
		.docs__toc-toggle[aria-expanded='true'] :global(svg) {
			transform: rotate(180deg);
		}
	}
	@media (max-width: 850px) {
		.docs {
			grid-template-columns: minmax(0, 1fr);
			padding: 1rem 1rem 3rem;
			gap: 1.5rem;
		}
		.docs__sidebar {
			display: none;
		}
		.docs__reading {
			grid-column: 1;
			margin-block: 0;
		}
		.docs__topbar {
			position: sticky;
			top: 0;
			z-index: 3;
			display: flex;
			align-items: start;
			gap: 0.5rem;
			background: var(--loaf-surface);
			padding-block: 0.5rem;
			border-bottom: 1px solid var(--loaf-border-color);
		}
		.docs__breadcrumbs {
			min-width: 0;
		}
		.docs__mobile-nav {
			display: block;
			flex-shrink: 0;
			position: static;
		}
		:global(.popover-container.docs__index-panel) {
			left: 0;
			top: calc(100% + 0.5rem);
			width: min(22rem, calc(100vw - 2rem));
			max-height: 50dvh;
		}
		.docs__pagination {
			bottom: max(0.5rem, var(--loaf-safe-area-bottom));
		}
	}
	@media (max-width: 600px) {
		:global(.popover-container.docs__toc-panel) {
			width: min(17rem, calc(100vw - 5rem));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.popover-container.docs__index-panel),
		:global(.popover-container.docs__toc-panel),
		.docs__index-toggle :global(svg),
		.docs__breadcrumbs :global(.tag),
		.docs__toc-toggle :global(svg) {
			transition: none;
		}
		.docs__breadcrumbs :global(.tag:hover) {
			transform: none;
		}
	}
</style>
