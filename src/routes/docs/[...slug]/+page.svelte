<script lang="ts">
	import SubNav from '$lib/components/nav/sub-nav.svelte';
	import Popover from '$lib/components/misc/Popover.svelte';
	import Link from '$lib/components/misc/Link.svelte';
	import Tags from '$lib/components/misc/Tags.svelte';
	import ChevronDown from '$lib/components/icons/chevron-down.svelte';
	import ChevronLeft from '$lib/components/icons/arrow-left.svelte';
	import ChevronRight from '$lib/components/icons/arrow-right.svelte';
	import { documents, sectionLinks, sectionTitle } from '../../../docs';
	import { onMount, tick } from 'svelte';
	import { visibleHeadingSpan } from '../../../docs/visible-headings';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let indexOpen = $state(false);
	let tocOpen = $state(false);
	let reading: HTMLDivElement;
	let scroller: HTMLElement | null = null;
	let progress = $state(0);
	let visibleSpan = $state<[number, number]>([-1, -1]);
	let hasScrollRange = $state(false);
	const Content = $derived(data.Content);
	const toc = $derived(
		data.doc.headings.filter((heading) => heading.depth > 1 && heading.depth < 4)
	);
	const sectionEntry = $derived(documents.find((doc) => doc.section === data.doc.section));
	function syncProgress() {
		if (!scroller) return;
		const range = scroller.scrollHeight - scroller.clientHeight;
		hasScrollRange = range > 0;
		progress = range > 0 ? Math.min(100, Math.max(0, (scroller.scrollTop / range) * 100)) : 100;
		const viewport = scroller.getBoundingClientRect();
		let top = Math.max(0, viewport.top + scroller.clientTop);
		let bottom = Math.min(
			window.innerHeight,
			viewport.top + scroller.clientTop + scroller.clientHeight
		);
		const topbar = reading.querySelector<HTMLElement>('.docs__topbar');
		if (topbar && getComputedStyle(topbar).position === 'sticky') {
			const bar = topbar.getBoundingClientRect();
			if (bar.top <= top + 1) top = Math.max(top, bar.bottom);
		}
		const pagination = reading.querySelector<HTMLElement>('.docs__pagination');
		if (pagination) {
			const footer = pagination.getBoundingClientRect();
			if (footer.top < bottom && footer.bottom > top) bottom = footer.top;
		}
		visibleSpan = visibleHeadingSpan(
			toc.map(
				(heading) =>
					document.getElementById(heading.id)?.getBoundingClientRect() ?? {
						top: Infinity,
						bottom: Infinity
					}
			),
			top,
			bottom
		);
	}
	// Each rendered TOC measures its own rows, including wrapping and touch target sizes.
	function indicator(node: HTMLDivElement, span: [number, number]) {
		function measure() {
			const rows = node.querySelectorAll<HTMLElement>('.docs__toc-list li');
			const first = rows[span[0]];
			const last = rows[span[1]];
			node.style.setProperty('--indicator-top', `${first?.offsetTop ?? 0}px`);
			node.style.setProperty(
				'--indicator-height',
				`${first && last ? last.offsetTop + last.offsetHeight - first.offsetTop : 0}px`
			);
		}
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		measure();
		return {
			update(next: [number, number]) {
				span = next;
				measure();
			},
			destroy() {
				observer.disconnect();
			}
		};
	}
	function scrollToProgress(value: number) {
		if (!scroller) return;
		scroller.scrollTo({
			top: ((scroller.scrollHeight - scroller.clientHeight) * value) / 100,
			behavior: 'instant'
		});
		syncProgress();
	}
	function progressKey(event: KeyboardEvent) {
		const steps: Record<string, number> = {
			ArrowDown: 2,
			ArrowRight: 2,
			ArrowUp: -2,
			ArrowLeft: -2,
			PageDown: 10,
			PageUp: -10
		};
		if (event.key === 'Home' || event.key === 'End' || event.key in steps) {
			event.preventDefault();
			scrollToProgress(
				event.key === 'Home'
					? 0
					: event.key === 'End'
						? 100
						: Math.max(0, Math.min(100, progress + steps[event.key]))
			);
		}
	}
	function closeToc() {
		tocOpen = false;
	}
	function selectHeading(event: MouseEvent) {
		const id = (event.currentTarget as HTMLAnchorElement).hash.slice(1);
		closeToc();
		indexOpen = false;
		requestAnimationFrame(() => {
			const heading = document.getElementById(id);
			heading?.setAttribute('tabindex', '-1');
			heading?.focus({ preventScroll: true });
		});
	}
	onMount(() => {
		scroller = document.getElementById('loaf');
		const observer = new ResizeObserver(syncProgress);
		if (scroller) observer.observe(scroller);
		observer.observe(reading);
		reading.querySelectorAll('h2, h3, .docs__topbar').forEach((node) => observer.observe(node));
		document.fonts.addEventListener('loadingdone', syncProgress);
		scroller?.addEventListener('scroll', syncProgress, { passive: true });
		window.addEventListener('resize', syncProgress);
		syncProgress();
		return () => {
			observer.disconnect();
			document.fonts.removeEventListener('loadingdone', syncProgress);
			scroller?.removeEventListener('scroll', syncProgress);
			window.removeEventListener('resize', syncProgress);
		};
	});
	afterNavigate(async () => {
		indexOpen = false;
		tocOpen = false;
		await tick();
		if (!page.url.hash) document.getElementById('loaf')?.scrollTo({ top: 0, behavior: 'instant' });
		syncProgress();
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

{#snippet tableOfContents()}
	<ul class="docs__toc-list">
		{#each toc as heading (heading.id)}<li class:docs__toc-nested={heading.depth === 3}>
				<a href={`#${heading.id}`} onclick={selectHeading}>{heading.text}</a>
			</li>{/each}
	</ul>
{/snippet}

{#snippet contents()}
	<strong>On this page</strong>
	<div class="docs__toc-content" use:indicator={visibleSpan}>
		<span class="docs__indicator" aria-hidden="true"></span>
		<input
			class="docs__progress"
			type="range"
			min="0"
			max="100"
			step="0.1"
			value={progress}
			disabled={!hasScrollRange}
			aria-label="Reading progress; scroll guide"
			aria-valuetext={`${Math.round(progress)}% read`}
			aria-orientation="vertical"
			oninput={(event) => scrollToProgress(event.currentTarget.valueAsNumber)}
			onkeydown={progressKey}
		/>
		{@render tableOfContents()}
	</div>
{/snippet}

<div class="docs">
	<a class="docs__skip" href="#guide-content">Skip section navigation</a>
	<aside class="docs__sidebar">
		<Link url="/docs/">Loafkit UI docs</Link>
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
					}}><ChevronDown />Index</button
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
			<nav class="docs__breadcrumbs" aria-label="Breadcrumb">
				<ol>
					<li><a href="/"><Tags tags={[{ name: 'Home' }]} /></a></li>
					<li><a href="/docs/introduction/"><Tags tags={[{ name: 'Docs' }]} /></a></li>
					{#if sectionEntry && sectionEntry.href !== data.doc.href}<li>
							<a href={sectionEntry.href}
								><Tags tags={[{ name: sectionTitle(data.doc.section) }]} /></a
							>
						</li>{/if}
					<li aria-current="page"><Tags tags={[{ name: data.doc.title }]} /></li>
				</ol>
			</nav>
		</div>
		<main id="guide-content" tabindex="-1" class="docs__article">
			{#key data.doc.slug}<Content />{/key}
		</main>
		<footer class="docs__footer">
			<Link
				url={`https://github.com/ciabidev/loaf-web/edit/main/src/docs/content/${data.doc.slug}.svx`}
				>Edit this page on GitHub</Link
			>
			<span>Made with love by <a href="https://ciabi.dev">ciabi</a></span>
		</footer>
		<nav class="docs__pagination" aria-label="Previous and next guides">
			{#if data.previous}<a
					class="button button--elevated"
					href={data.previous.href}
					rel="prev"
					aria-label={`Previous guide: ${data.previous.title}`}
					><ChevronLeft /><span>{data.previous.title}</span></a
				>{/if}
			{#if data.next}<a
					class="button button--elevated docs__next"
					href={data.next.href}
					rel="next"
					aria-label={`Next guide: ${data.next.title}`}
					><span>{data.next.title}</span><ChevronRight /></a
				>{/if}
		</nav>
	</div>
	<aside class="docs__toc">
		<nav aria-label="On this page">
			{@render contents()}
		</nav>
	</aside>
</div>

<div class="docs__side-toc">
	<button
		class="docs__toc-toggle"
		aria-label="On this page"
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
		<nav aria-label="On this page side panel">
			{@render contents()}
		</nav>
	</Popover>
</div>

<style>
	:global(#loaf:has(.docs)) {
		scroll-padding-block: 8rem 6rem;
	}
	.docs {
		display: grid;
		grid-template-columns: 15rem minmax(0, 48rem) 12rem;
		gap: 2rem;
		max-width: 85rem;
		margin-inline: auto;
		padding: 2rem 1.5rem 4rem;
		align-items: start;
	}
	.docs__sidebar,
	.docs__toc {
		position: sticky;
		top: 1rem;
		max-height: calc(100dvh - 2rem);
		overflow-y: auto;
	}
	.docs__sidebar {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.docs__reading,
	.docs__article {
		font-size: 1rem;
		font-weight: 500;
		line-height: var(--loaf-readable-line-height);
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
		gap: 0.5rem;
		margin-top: 1.5rem;
		padding: 0.5rem;
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-shadow-lg);
	}
	.docs__pagination a {
		min-width: 0;
		max-width: 50%;
	}
	.docs__pagination a:only-child {
		max-width: 100%;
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
		margin-inline-start: auto;
	}
	.docs__toc,
	.docs__side-toc {
		font-size: 0.95rem;
		line-height: 1.4;
	}
	.docs__toc-content {
		position: relative;
		display: flex;
		gap: 0.5rem;
		margin-top: 0.75rem;
		align-items: stretch;
	}
	.docs__progress {
		appearance: none;
		writing-mode: vertical-lr;
		direction: ltr;
		width: 1.5rem;
		min-width: 1.5rem;
		height: auto;
		align-self: stretch;
		opacity: 0;
		z-index: 1;
		padding: 0;
		margin: 0;
		background: transparent;
		cursor: ns-resize;
		touch-action: none;
		border: 0;
		border-radius: var(--loaf-radius-pill);
	}
	.docs__indicator {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0.625rem;
		width: 0.25rem;
		border-radius: var(--loaf-radius-pill);
		background: color-mix(in srgb, var(--loaf-accent) 30%, transparent);
		pointer-events: none;
	}
	.docs__indicator::after {
		content: '';
		position: absolute;
		left: -0.125rem;
		top: var(--indicator-top, 0px);
		height: var(--indicator-height, 0px);
		width: 0.5rem;
		border-radius: inherit;
		background: var(--loaf-accent);
		transition:
			top 200ms var(--loaf-ease-fluid),
			height 200ms var(--loaf-ease-fluid);
	}
	.docs__toc-content:has(.docs__progress:active) .docs__indicator::after {
		transition: none;
	}
	.docs__toc-content:has(.docs__progress:focus-visible) {
		outline: 2px solid var(--loaf-focus-ring);
		outline-offset: 2px;
	}
	@media (pointer: coarse) {
		.docs__progress {
			width: 2.75rem;
			min-width: 2.75rem;
		}
		.docs__indicator {
			left: 1.25rem;
		}
		.docs__toc-list a {
			min-height: 2.75rem;
		}
	}
	.docs__toc-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		min-width: 0;
	}
	.docs__toc-list a {
		display: block;
		padding-block: 0.3rem;
		text-decoration: none;
		color: var(--loaf-text);
		overflow-wrap: anywhere;
		border-radius: var(--loaf-radius-xs);
	}
	.docs__toc-list a:hover,
	.docs__toc-list a:focus-visible {
		background: var(--loaf-nav-hover-bg);
	}
	.docs__toc-nested {
		margin-inline-start: 0.75rem;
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
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	:global(.popover-container.docs__index-panel) {
		transform-origin: top left;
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
			grid-template-columns: 13rem minmax(0, 1fr);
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
		.docs__indicator::after,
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
