<script lang="ts">
	let { name, src }: { name: string; src: string } = $props();
</script>

<div class="pfp">
	<img {src} alt={name} />
</div>
<h1 class="bio-title">{name}<span class="h300"></span></h1>

<style>
	.pfp {
		min-width: 9.375rem;
		min-height: 9.375rem;
		max-width: 9.375rem;
		max-height: 9.375rem;
		border-radius: var(--loaf-radius-circle-px);
		overflow: hidden;
	}

	.pfp > img {
		width: 9.375rem;
		user-select: none;
		-webkit-user-select: none; /* Safari / iOS */
		-ms-user-select: none;
		height: 9.375rem;
	}

	.bio-title {
		color: var(--loaf-text);
		user-select: none;
		-webkit-user-select: none; /* Safari / iOS */
		-ms-user-select: none;
		font-size: var(--loaf-font-size-3xl);
		font-weight: 430;
	}
</style>
