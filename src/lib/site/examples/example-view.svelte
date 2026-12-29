<script lang="ts">
	import MusicLibrary from './music-library.svelte';
	import MediaDownloader from './media-downloader.svelte';
	import EventForm from './plan-an-event.svelte';
	import AnimeManga from './animemanga.svelte';
	let { example, usePreviewFlavor = false }: { example: string; usePreviewFlavor?: boolean } = $props();
</script>

{#if example === 'downloader'}<MediaDownloader {usePreviewFlavor} />
{:else if example === 'tasks'}<EventForm />
{:else if example === 'media'}<AnimeManga />
{:else}<MusicLibrary />{/if}
