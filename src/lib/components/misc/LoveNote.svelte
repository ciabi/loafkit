<script lang="ts">
	import HeartSolid from '../icons/heart.svelte';

	interface Props {
		/** Keep the note fixed to the bottom of the viewport. */
		sticky?: boolean;
	}

	let { sticky = true }: Props = $props();
</script>

<div class="lovenote-container" class:lovenote-container--sticky={sticky}>
	<HeartSolid
		style="color: red; min-width: 0.9375rem; min-height: 0.9375rem; max-width: 0.9375rem; max-height: 0.9375rem;"
	/>

	<div class="loaf-subtext lovenote">
		made with love by the <a href="https://ciabi.dev/">ciabi dev team</a>
	</div>
</div>

<style>
	.lovenote-container {
		order: 2;
		position: static;
		justify-content: center;
		align-items: center;
		width: 100%;
		display: flex;
		flex-direction: row;
		vertical-align: middle;
		gap: var(--loaf-spacing-sm);
	}

	.lovenote-container--sticky {
		position: fixed;
		left: 0;
		z-index: var(--loaf-z-overlay);
		bottom: calc(var(--loaf-safe-area-bottom, 0px) + var(--loaf-spacing-sm));
	}

	:global(#basket:has(> .navbar[data-position='bottom']:not(.test))) .lovenote-container--sticky {
		bottom: calc(var(--loaf-navbar-height) + var(--loaf-spacing-sm));
	}

	.lovenote {
		font-size: var(--loaf-font-size-xs);
	}

	/* .lovenote::after {
    content: "made with love by the ciabi development team (me 😢)";
  } */

	@media only screen and (max-width: 600px) {
		/* lazy ahh coding */
		/* .lovenote::after {
      content: "made with love by the ciabi team (me 😢)";
    } */

		.lovenote-container--sticky {
			bottom: calc(var(--loaf-safe-area-bottom, 0px) + var(--loaf-spacing-md));
		}

		:global(#basket:has(> .navbar[data-position='bottom']:not(.test))) .lovenote-container--sticky,
		:global(#basket:has(> .navbar[data-position$='-bottom']:not(.test)))
			.lovenote-container--sticky {
			bottom: calc(var(--loaf-navbar-safe-height-bottom-mobile, var(--loaf-mobile-navbar-bottom-safe-height)) + var(--loaf-spacing-md));
		}
	}
</style>
