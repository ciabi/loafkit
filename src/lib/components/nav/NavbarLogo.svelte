<script lang="ts">
	let { src, alt = 'logo' }: { src: string; alt?: string } = $props();
</script>

<div class="logo" aria-label={alt}>
	<img class="biology-logo" {src} {alt} />
</div>

<style>
	.logo {
		display: flex;
		align-items: center;
		flex-direction: column;
		justify-content: safe center;
		color: var(--loaf-nav-highlight);
		font-size: var(--loaf-font-size-sm);
		padding: var(--loaf-spacing-md) var(--loaf-spacing-2xs);
		opacity: 1;
		min-width: fit-content;
		min-height: var(--loaf-touch-target);
		text-decoration: none;
	}

	.biology-logo {
		/* Horizontal bars stretch the logo wrapper; fit the image inside its padding. */
		block-size: 50px;
		max-block-size: 100%;
		min-block-size: 0;
		inline-size: auto;
		max-inline-size: 50px;
		aspect-ratio: 1;
		object-fit: cover;
		user-select: none;
		-webkit-user-select: none; /* Safari / iOS */
		-ms-user-select: none;
	}
	@media screen and (max-width: 600px) {
		.logo {
			display: none;
		}
	}
</style>
