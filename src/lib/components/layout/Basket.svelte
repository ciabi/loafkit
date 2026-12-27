<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div id="basket">
	{@render children()}
</div>

<style>
	:global(html:has(#basket)),
	:global(body:has(#basket)) {
		margin: 0;
		overflow: hidden;
		overscroll-behavior-y: none;
	}

	#basket {
		height: 100dvh;
		width: 100%;
		overscroll-behavior-y: none;
		overflow-y: hidden;
		display: flex;
		flex-direction: column;
		background: var(--loaf-nav-bg);
		animation: basket-enter var(--loaf-duration-enter) var(--loaf-ease-out);
	}

	@keyframes basket-enter {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		#basket {
			animation: none;
		}
	}
</style>
