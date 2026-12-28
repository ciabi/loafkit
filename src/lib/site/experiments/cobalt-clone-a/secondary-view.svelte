<script lang="ts">
	import Callout from '$lib/components/misc/callout.svelte';
	import type { Route } from './model';

	let { kind }: { kind: Extract<Route, 'remux' | 'donate'> } = $props();
</script>

{#if kind === 'remux'}
	<article class="page">
		<h1>remux</h1>

		<p class="lead">
			remux changes the container of a media file without re-encoding it. the codec data stays as it is, and the
			file is wrapped in a container that a player or editor understands better. it can fix missing timing info
			or make a file work in older software.
		</p>

		<p>
			common containers are mp4, webm, mp3, ogg, opus, wav, and m4a. remuxing is lossless because the media
			data isn’t re-encoded, so the quality doesn’t change.
		</p>

		<Callout variant="info" title="not part of this example">
			<p>there’s no file picker and no remux job here. this page explains the idea and stops there.</p>
		</Callout>
	</article>
{:else}
	<article class="page">
		<h1>donate</h1>

		<p class="lead">
			there’s no donation flow in this example. the original site’s donate page supports the cobalt project,
			and that’s a relationship with a real project, not something this copy can stand in for.
		</p>

		<Callout variant="info" title="no payment, no account">
			<p>
				this page has no checkout, no account, and no external link. it’s a placeholder so the rail stays
				complete.
			</p>
		</Callout>
	</article>
{/if}

<style>
	.page {
		width: min(40rem, 100%);
		margin: 0 auto;
		padding: 2rem 1.5rem 3rem;
	}

	.page h1 {
		margin: 0 0 0.75rem;
		font-size: 1.5rem;
		font-weight: 600;
	}

	.page p {
		margin: 0 0 0.75rem;
		font-size: 0.9375rem;
		line-height: 1.7;
	}

	.page .lead {
		font-size: 1rem;
	}
</style>