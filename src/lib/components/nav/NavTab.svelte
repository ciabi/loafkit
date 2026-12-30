<script lang="ts">
	import type { Component, ComponentType } from 'svelte';

	interface Props {
		Icon?: Component | ComponentType;
		href: string;
		label: string;
		layout?: 'vertical' | 'horizontal';
		iconColor?: string;
		active?: boolean;
		class?: string;
		style?: string;
		target?: string;
		rel?: string;
	}

	let {
		Icon,
		href,
		label,
		layout,
		iconColor,
		active = false,
		class: className = '',
		style,
		target,
		rel
	}: Props = $props();
	let link!: HTMLAnchorElement;

	import { tick } from 'svelte';

	// ...inside NavTab.svelte...

	const scrollToTab = async (ele: HTMLElement) => {
		await tick();
		const tabList = ele.parentElement;
		if (!tabList) return;

		const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
			? 'instant'
			: 'smooth';

		// Only scroll horizontally if the container overflows horizontally
		if (tabList.scrollWidth > tabList.clientWidth) {
			const left = ele.offsetLeft - tabList.clientWidth / 2 + ele.offsetWidth / 2;
			tabList.scrollTo({ left, behavior });
		}

		// Only scroll vertically if the container overflows vertically (e.g. left/right sidebar)
		if (tabList.scrollHeight > tabList.clientHeight) {
			const top = ele.offsetTop - tabList.clientHeight / 2 + ele.offsetHeight / 2;
			tabList.scrollTo({ top, behavior });
		}
	};

	$effect(() => {
		if (active && link) {
			const id = setTimeout(() => scrollToTab(link), 50);
			return () => clearTimeout(id);
		}
	});


</script>

<a
	draggable="false"
	class:active
	class="navbar-tab {className}"
	{href}
	{target}
	{rel}
	onmousedown={(e) => e.preventDefault()}

	aria-label={label}
	aria-current={active ? 'page' : undefined}
	class:horizontal={layout === 'horizontal'}
	style="--icon-color: {iconColor ?? 'currentColor'}; {style ?? ''}"
	bind:this={link}
	onfocus={() => scrollToTab(link)}
>
	{#if Icon}
		<Icon
			aria-hidden="true"
			style="width: 1em; height: 1em; font-size: var(--loaf-icon-size-mobile); color: var(--active-icon-color, var(--icon-color));"
			class="loaf-icon"
		/>
	{/if}
	<span class="tab-title">{label}</span>
</a>

<style lang="css">
	/* the .active class is enabled when the path of the tab is = to the path of the current page, meaning the tab is active. The :active selector is only when the element itself is active. */
	@keyframes afterClick {
		0% {
			transform: scale(0.85);
		}
		50% {
			transform: scale(1.1);
		}
		100% {
			transform: scale(1);
		}
	}

	.tab-title {
		white-space: nowrap;
	}

	.navbar-tab {
		transition:
			transform 250ms cubic-bezier(0.33, 1, 0.68, 1),
			background-color var(--loaf-duration-hover) var(--loaf-ease-out),
			color var(--loaf-duration-hover) var(--loaf-ease-out);
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: var(--loaf-spacing-2xs);
		min-width: var(--loaf-navbar-width);
		min-height: var(--loaf-touch-target);
		height: fit-content;
		padding: var(--loaf-navbar-tab-padding);
		text-align: center;
		color: var(--loaf-nav-highlight);
		font-size: var(--loaf-navbar-font-size);
		text-decoration: none;
		touch-action: manipulation;
		overflow-x: hidden;
		overflow-y: hidden;
		user-select: none;
		-webkit-user-select: none; /* Safari / iOS */
		-ms-user-select: none;
		border-radius: var(--loaf-radius-md);
		flex-shrink: 0;
		min-width: var(--loaf-navbar-width);
	}

	.navbar-tab:focus-visible {
		position: relative;
		z-index: 1;
		outline: var(--loaf-focus-width) solid currentColor;
		outline-offset: calc(-1 * var(--loaf-focus-offset));
	}

	:global(.navbar[data-position='top']) .navbar-tab,
	:global(.navbar[data-position='bottom']) .navbar-tab {
		height: auto;
	}

	@media screen and (max-width: 600px) {
	:global(.navbar[data-position='top']) .navbar-tab,
		:global(.navbar[data-position='bottom']) .navbar-tab,
		:global(.navbar[data-position$='-top']) .navbar-tab,
		:global(.navbar[data-position$='-bottom']) .navbar-tab {
			flex: 1 0 auto;
			min-width: 4.75rem; /* ~76px: gives "Lab" plenty of breathing room */
			height: fit-content;
			padding-left: var(--loaf-control-padding-x-md);
			padding-right: var(--loaf-control-padding-x-md);
		}
	}

	.navbar-tab.horizontal {
		flex-direction: row;
		justify-content: flex-start;
		height: auto;
		padding: var(--loaf-navbar-tab-padding-x);
		column-gap: var(--loaf-navbar-tab-padding-x);
	}

	/* shrinks down for a little then scales back up once it gains the .active class */
	.navbar-tab:active:not(.active) {
		transform: scale(0.85, 0.85);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
	}

	.navbar-tab.active {
		--active-icon-color: var(--loaf-nav-highlight-active);
		animation: 0.3s afterClick cubic-bezier(0.33, 1, 0.68, 1);
		background: var(--loaf-accent-secondary);
		color: var(--loaf-nav-highlight-active);
		--icon-color: var(--loaf-nav-highlight-active);
	}

	.navbar-tab.active:active {
		background: var(--loaf-accent-secondary-pressed);
	}
	@media (prefers-reduced-motion: reduce) {
		.navbar-tab,
		.navbar-tab.active {
			animation: none;
			transition: none;
		}
	}

	@media (hover: hover) {
		.navbar-tab:hover:not(.active) {
			background: var(--loaf-nav-bg-hover);
		}
	}
</style>
