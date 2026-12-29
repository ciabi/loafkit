<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import PageContainer from '$components/misc/PageContainer.svelte';
	import Tags from '$components/misc/Tags.svelte';
	import Pagination from '$components/nav/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const Content = $derived(data.Content);
	const embedQuery = $derived(page.url.searchParams.has('embed') ? page.url.search : '');
	const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

	afterNavigate(({ from, to }) => {
		if (from?.url.pathname !== to?.url.pathname && !to?.url.hash) {
			document.getElementById('loaf')?.scrollTo({ top: 0, behavior: 'instant' });
		}
	});
</script>

<svelte:head>
	<title>{data.title} · Loafkit UI updates</title>
	<meta name="description" content={`What's new in Loafkit UI ${data.version}.`} />
</svelte:head>

<PageContainer pageId="updates-page" class="updates" maxWidth="50rem">
	<article class="updates__release" aria-labelledby="release-title">
		<header class="updates__header paragraph-text">
			<div class="updates__meta">
				<Tags tags={[{ name: data.version, color: 'var(--loaf-text);' }]} />
				<time datetime={data.date}>{dateFormat.format(new Date(data.date))}</time>
			</div>
			<h1 id="release-title">{data.title}</h1>
		</header>
		<div class="loaf-paragraph-text">
			{#key data.version}<Content />{/key}
		</div>
	</article>

	<Pagination
		label="browse releases"
		data-sveltekit-preload-data="hover"
		sticky
		previous={data.newer
			? {
					href: `${resolve('/updates/[[version]]', { version: data.newer })}/${embedQuery}`,
					label: `newer ${data.newer}`
				}
			: undefined}
		next={data.older
			? {
					href: `${resolve('/updates/[[version]]', { version: data.older })}/${embedQuery}`,
					label: `older ${data.older}`
				}
			: undefined}
	/>
</PageContainer>

<style>
	:global(#updates-page.updates) {
		margin-inline: auto;
		padding: clamp(4rem, 9vw, 6rem) var(--loaf-spacing-lg) var(--loaf-spacing-3xl);
	}

	.updates__release {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.updates__header {
		display: grid;
		gap: var(--loaf-spacing-md);
		margin-bottom: var(--loaf-spacing-xl);
		border-bottom: 1px solid var(--loaf-border-color);
	}

	.updates__meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--loaf-spacing-md);
		color: var(--loaf-text-muted);
		font-size: var(--loaf-font-size-sm);
	}

	.updates__meta :global(.tag) {
		padding: var(--loaf-spacing-xs) var(--loaf-spacing-md);
		font-size: var(--loaf-font-size-lg);
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}


</style>
