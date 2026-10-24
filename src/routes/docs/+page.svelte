<script lang="ts">
	import PageContainer from '$lib/components/misc/PageContainer.svelte';
	import Link from '$lib/components/misc/Link.svelte';
	import { navigationDocuments as documents, sectionTitle } from '../../docs';
	import { page } from '$app/state';
	const sections = [...new Set(documents.map((doc) => doc.section))];
</script>

<svelte:head>
	<title>Documentation | Loafkit UI</title>
	<meta
		name="description"
		content="Practical guides and complete component references for setting up Loafkit UI, composing components, and making your own flavors."
	/>
	<meta property="og:title" content="Documentation | Loafkit UI" />
	<meta
		property="og:description"
		content="Start with app setup, then build a reading list with cards, fields, dialogs, and your own flavor."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content={page.url.origin + '/docs/'} />
	<meta property="og:image" content={page.url.origin + '/favicon/favicon-96x96.png'} />
	<meta name="twitter:card" content="summary" />
	<link rel="canonical" href={page.url.origin + '/docs/'} />
</svelte:head>

<PageContainer pageId="documentation" maxWidth="52rem">
	<div class="docs-index loaf-paragraph-text paragraph-text">
		<h1>Let's make something useful</h1>
		<p>
			These guides cover Loafkit UI, the published Svelte 5 library. The Loafkit starter is still
			planned. You can use every component here without it.
		</p>
		<p>
			New here? Start with the introduction and app setup. Already building? Jump to the component
			you need, or try the <Link url="/gallery/">full gallery</Link>.
		</p>
		{#each sections as section (section)}
			<section id={section || 'overview'}>
				<h2>{section ? sectionTitle(section) : 'Start here'}</h2>
				<ul>
					{#each documents.filter((doc) => doc.section === section) as doc (doc.slug)}
						<li>
							<Link url={doc.href}>{doc.title}</Link>
							<p>{doc.description}</p>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</PageContainer>

<style>
	.docs-index {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding-block: 2rem;
	}
	.docs-index > :global(*) {
		margin-block: 0;
	}
	.docs-index section > h2 {
		border-bottom: 0.0938rem solid var(--loaf-border-color);
		margin-bottom: 0.5rem;
	}
	.docs-index li {
		margin-block: 1rem;
	}
	.docs-index li p {
		margin-block: 0.25rem;
	}
</style>
