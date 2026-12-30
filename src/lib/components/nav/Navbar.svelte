<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		test?: boolean;
		ariaLabel?: string;
		class?: string;
		style?: string;
		position?:
			| 'top'
			| 'right'
			| 'left-top'
			| 'left-bottom'
			| 'bottom'
			| 'left'
			| 'right-top'
			| 'right-bottom';
		children: Snippet;
	}

	let {
		test = false,
		ariaLabel,
		position = 'bottom',
		class: className = '',
		style,
		children
	}: Props = $props();
</script>

<nav class="navbar {className}" {style} class:test data-position={position} aria-label={ariaLabel}>
	<div class="navbar-tabs">
		{@render children()}
	</div>
</nav>

<style>
	.navbar,
	.navbar-tabs {
		display: flex;
		flex-direction: row;
	}

	.navbar {
		overflow: hidden;
		width: 100%;
		height: var(--loaf-navbar-height);
		justify-content: center;
		align-items: center;
		overflow-y: hidden;
		z-index: var(--loaf-z-navbar);
		background-color: var(--loaf-nav-bg);
	}

	.navbar:not(.test) {
		position: fixed;
	}

	.navbar[data-position='top'] {
		top: 0;
		left: 0;
	}

	.navbar[data-position='bottom'] {
		bottom: 0;
		left: 0;
	}

	.navbar[data-position^='left'],
	.navbar[data-position^='right'] {
		top: 0;
		width: calc(var(--loaf-navbar-width) + var(--loaf-navbar-inner-padding) * 2);
		height: 100%;
		padding: 0;
	}

	.navbar[data-position^='left'] {
		left: 0;
	}

	.navbar[data-position^='right'] {
		right: 0;
	}

	.navbar-tabs {
		z-index: var(--loaf-z-raised);
		max-width: 100%;
		height: fit-content;
		padding: var(--loaf-navbar-inner-padding);
		justify-content: space-between;
		overflow-x: auto;
		overflow-y: hidden;
		scrollbar-width: none;
	}

	.navbar-tabs::-webkit-scrollbar {
		display: none;
	}

	.navbar[data-position='top'] .navbar-tabs,
	.navbar[data-position='bottom'] .navbar-tabs {
		height: 100%;
		align-items: stretch;
	}

	.navbar[data-position^='left'] .navbar-tabs,
	.navbar[data-position^='right'] .navbar-tabs {
		flex-direction: column;
		width: 100%;
		max-height: 100%;
		height: 100%;
		justify-content: flex-start;
		overflow-x: hidden;
		overflow-y: auto;
		padding-bottom: var(--loaf-navbar-tab-padding);
	}

	.navbar > * {
		z-index: 2;
	}

	@media screen and (max-width: 600px) {
		.navbar[data-position='top'],
		.navbar[data-position='bottom'] {
			height: var(--loaf-navbar-height-mobile);
		}

		.navbar[data-position='top'] .navbar-tabs,
		.navbar[data-position='bottom'] .navbar-tabs {
			height: fit-content;
			align-items: normal;
		}

		.navbar[data-position$='-top'],
		.navbar[data-position$='-bottom'] {
			left: 0;
			right: auto;
			width: 100%;
			height: var(--loaf-navbar-height-mobile);
		}

		.navbar[data-position$='-top'] {
			top: 0;
			bottom: auto;
		}

		.navbar[data-position$='-bottom'] {
			top: auto;
			bottom: 0;
		}

		.navbar[data-position$='-top'] .navbar-tabs,
		.navbar[data-position$='-bottom'] .navbar-tabs {
			flex-direction: row;
			width: auto;
			max-width: 100%;
			height: fit-content;
			max-height: none;
			align-items: normal;
			justify-content: space-between;
			overflow-x: auto;
			overflow-y: hidden;
			padding-bottom: var(--loaf-navbar-inner-padding);
		}

		.navbar[data-position='top'],
		.navbar[data-position$='-top'] {
			height: var(--loaf-navbar-safe-height-top-mobile);
			padding-top: var(--loaf-safe-area-top);
		}

		.navbar[data-position='bottom'],
		.navbar[data-position$='-bottom'] {
			height: var(--loaf-navbar-safe-height-bottom-mobile);
			padding-bottom: var(--loaf-safe-area-bottom);
		}
		.navbar[data-position='top'] .navbar-tabs,
			.navbar[data-position='bottom'] .navbar-tabs,
			.navbar[data-position$='-top'] .navbar-tabs,
			.navbar[data-position$='-bottom'] .navbar-tabs {
				/* Prevents left-edge clipping when scrolled all the way left */
				justify-content: flex-start;
				gap: var(--loaf-spacing-xs);
				width: fit-content; /* Centers via parent .navbar when tabs fit */
						max-width: 100%;    /* Triggers horizontal scroll when tabs overflow */

			}
	}

	@media screen and (max-height: 600px) {
		.navbar[data-position='top'],
		.navbar[data-position='bottom'] {
			height: var(--loaf-navbar-height-mobile);
		}
	}
</style>
