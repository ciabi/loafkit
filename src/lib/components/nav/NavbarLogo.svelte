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
		width: 50px;
		object-fit: cover;
		height: 50px;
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
