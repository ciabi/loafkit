<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { visibleHeadingSpan } from './visible-headings.js';
	export interface PageHeading { id: string; text: string; depth?: number; }
	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
		headings: PageHeading[];
		scrollContainer?: HTMLElement | null;
		content?: HTMLElement;
		title?: string;
		viewport?: () => { top: number; bottom: number };
		onNavigate?: (id: string) => void;
	}
	let { headings, scrollContainer, content, title = 'On this page', viewport, onNavigate, class: className = '', ...rest }: Props = $props();
	let scroller: HTMLElement | null = null;
	let progress = $state(0);
	let visibleSpan = $state<[number, number]>([-1, -1]);
	let hasScrollRange = $state(false);
	let headingList: HTMLUListElement;
	function keepVisibleSpanInList(span: [number, number]) {
		if (!headingList || span[0] < 0) return;
		const first = headingList.children[span[0]] as HTMLElement | undefined;
		const last = headingList.children[span[1]] as HTMLElement | undefined;
		if (!first || !last) return;
		const firstTop = first.offsetTop - headingList.offsetTop;
		const lastBottom = last.offsetTop + last.offsetHeight - headingList.offsetTop;
		const visibleTop = headingList.scrollTop;
		const visibleBottom = visibleTop + headingList.clientHeight;
		if (firstTop < visibleTop) {
			headingList.scrollTop = Math.max(0, firstTop - 2);
		} else if (
			lastBottom > visibleBottom &&
			lastBottom - firstTop <= headingList.clientHeight
		) {
			headingList.scrollTop = Math.min(
				lastBottom - headingList.clientHeight + 2,
				headingList.scrollHeight - headingList.clientHeight
			);
		}
	}
	function syncProgress() {
		if (!scroller) return;
		const range = scroller.scrollHeight - scroller.clientHeight;
		hasScrollRange = range > 0;
		progress = range > 0 ? Math.min(100, Math.max(0, (scroller.scrollTop / range) * 100)) : 100;
		const bounds = scroller.getBoundingClientRect();
		let top = Math.max(0, bounds.top + scroller.clientTop);
		let bottom = Math.min(
			window.innerHeight,
			bounds.top + scroller.clientTop + scroller.clientHeight
		);
		if (viewport) ({ top, bottom } = viewport());
		const nextSpan = visibleHeadingSpan(
			headings.map(
				(heading) =>
					document.getElementById(heading.id)?.getBoundingClientRect() ?? {
						top: Infinity,
						bottom: Infinity
					}
			),
			top,
			bottom
		);
		if (nextSpan[0] !== visibleSpan[0] || nextSpan[1] !== visibleSpan[1]) {
			visibleSpan = nextSpan;
			keepVisibleSpanInList(nextSpan);
		}
	}
	// Each rendered TOC measures its own rows, including wrapping and touch target sizes.
	function indicator(node: HTMLDivElement, span: [number, number]) {
		const list = node.querySelector<HTMLUListElement>('.on-this-page__list');
		function measure() {
			const rows = node.querySelectorAll<HTMLElement>('.on-this-page__list li');
			const first = rows[span[0]];
			const last = rows[span[1]];
			node.style.setProperty('--indicator-top', `${(first?.offsetTop ?? 0) - (list?.scrollTop ?? 0)}px`);
			node.style.setProperty(
				'--indicator-height',
				`${first && last ? last.offsetTop + last.offsetHeight - first.offsetTop : 0}px`
			);
		}
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		list?.addEventListener('scroll', measure, { passive: true });
		measure();
		return {
			update(next: [number, number]) {
				span = next;
				measure();
			},
			destroy() {
				observer.disconnect();
				list?.removeEventListener('scroll', measure);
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

	function selectHeading(event: MouseEvent) {
		const id = (event.currentTarget as HTMLAnchorElement).hash.slice(1);
		const heading = document.getElementById(id);
		if (!heading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		history.replaceState(history.state, '', `#${encodeURIComponent(id)}`);
		onNavigate?.(id);
		requestAnimationFrame(() => {
			heading.scrollIntoView({ block: 'start', behavior: 'instant' });
			heading.setAttribute('tabindex', '-1');
			heading.focus({ preventScroll: true });
			syncProgress();
		});
	}
	$effect(() => {
		void headings;
		const root = scrollContainer ?? document.documentElement;
		scroller = root;
		const target = root === document.documentElement ? window : root;
		const observer = new ResizeObserver(syncProgress);
		observer.observe(root);
		if (content) observer.observe(content);
		headings.forEach((heading) => {
			const node = document.getElementById(heading.id);
			if (node) observer.observe(node);
		});
		document.fonts.addEventListener('loadingdone', syncProgress);
		target.addEventListener('scroll', syncProgress, { passive: true });
		window.addEventListener('resize', syncProgress);
		syncProgress();
		return () => {
			observer.disconnect();
			document.fonts.removeEventListener('loadingdone', syncProgress);
			target.removeEventListener('scroll', syncProgress);
			window.removeEventListener('resize', syncProgress);
		};
	});
</script>
<nav {...rest} class="on-this-page {className}" aria-label={rest['aria-label'] ?? title}>

	<strong>{title}</strong>
	<div class="on-this-page__content" use:indicator={visibleSpan}>
		<span class="on-this-page__indicator" aria-hidden="true"></span>
		<input
			class="on-this-page__progress"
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
		<ul class="on-this-page__list" bind:this={headingList}>
		{#each headings as heading (heading.id)}<li class:on-this-page__nested={heading.depth === 3}><a href={`#${heading.id}`} onclick={selectHeading}>{heading.text}</a></li>{/each}
	</ul>
	</div>


</nav>
<style>
	.on-this-page {
		font-size: var(--loaf-font-size-sm);
		line-height: var(--loaf-line-height-compact);
		display: flex;
		flex-direction: column;
		max-height: 100%;
	}
	.on-this-page__content {
		position: relative;
		display: flex;
		overflow: clip;
		gap: var(--loaf-spacing-sm);
		margin-top: var(--loaf-spacing-md);
		align-items: stretch;
		min-height: 0;
	}
	.on-this-page__progress {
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
	.on-this-page__indicator {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0.625rem;
		width: 0.25rem;
		border-radius: var(--loaf-radius-pill);
		background: color-mix(in srgb, var(--loaf-accent) 30%, transparent);
		pointer-events: none;
	}
	.on-this-page__indicator::after {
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
	.on-this-page__content:has(.on-this-page__progress:active) .on-this-page__indicator::after {
		transition: none;
	}
	.on-this-page__content:has(.on-this-page__progress:focus-visible) {
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: var(--loaf-focus-offset);
	}
	@media (pointer: coarse) {
		.on-this-page__progress {
			width: 2.75rem;
			min-width: 2.75rem;
		}
		.on-this-page__indicator {
			left: 1.25rem;
		}
		.on-this-page__list a {
			min-height: var(--loaf-touch-target);
		}
	}
	.on-this-page__list {
		position: relative;
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-2xs);
		min-width: 0;
		flex: 1;
		overflow-y: auto;
	}
	.on-this-page__list a {
		display: block;
		padding-block: var(--loaf-spacing-xs);
		text-decoration: none;
		color: var(--loaf-text);
		overflow-wrap: anywhere;
		border-radius: var(--loaf-radius-xs);
	}
	.on-this-page__list a:hover,
	.on-this-page__list a:focus-visible {
		background: var(--loaf-hover-overlay);
	}
	.on-this-page__list a:active {
		background: var(--loaf-press-overlay);
	}
	.on-this-page__nested {
		margin-inline-start: var(--loaf-spacing-sm);
	}

	@media (prefers-reduced-motion: reduce) {
		.on-this-page__indicator::after {
			transition: none;
		}
	}
</style>