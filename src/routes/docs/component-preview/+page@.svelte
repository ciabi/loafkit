<script lang="ts">
	import '$lib/styles/app.css';
	import { page } from '$app/state';
	import { PageContainer, Profile, Card } from '$lib';
	const component = $derived(page.url.searchParams.get('component'));
	import image from '$lib/assets/emotions/hello.png';
</script>

<svelte:head><title>{component} preview | Loafkit UI</title><meta name="robots" content="noindex" /></svelte:head>

<div class="docs-component-preview">
{#if component === 'Basket'}
	<PageContainer pageId="library" maxWidth="56rem"><h1>your library</h1><p>saved articles will live here.</p></PageContainer>
{:else if component === 'Loaf'}
	<PageContainer pageId="notes" maxWidth="50rem"><h1>notes</h1><p>keep the note editor inside the content scroller.</p></PageContainer>
{:else if component === 'PageContainer'}
	<PageContainer pageId="saved-articles" maxWidth="64rem"><h1>saved articles</h1><Card title="A small reading list"><p>start with the next thing you want to read.</p></Card></PageContainer>
{:else if component === 'Profile'}
	<Profile name="reading room" src={image} />
{/if}
</div>

<style>
	.docs-component-preview { min-height: 100%; }
	:global(body:has(.docs-component-preview) #basket > .navbar),
	:global(body:has(.docs-component-preview) #flavor-picker) { display: none; }
	/* The host navbar is hidden here; its :has() layout rules still reserve space. */
	:global(body:has(.docs-component-preview) #loaf-wrapper) { width: 100% !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
</style>
