<script lang="ts">
	import PageContainer from '$lib/components/misc/PageContainer.svelte';
	import Card from '$lib/components/misc/Card.svelte';
	import Emoticon from '$lib/components/misc/Emoticon.svelte';
	import AiConversation from '$lib/site/ai-conversation.svelte';
	import MediaDownloader from '$lib/site/media-downloader.svelte';
	import TaskBoard from '$lib/site/task-board.svelte';
	import HabitGrid from '$lib/site/habit-grid.svelte';
	import RecipeKitchen from '$lib/site/recipe-kitchen.svelte';
	import StudioShop from '$lib/site/studio-shop.svelte';
	import TeamChat from '$lib/site/team-chat.svelte';
	import MediaBrowser from '$lib/site/media-browser.svelte';
	import BookTracker from '$lib/site/book-tracker.svelte';
	import AccountSettings from '$lib/site/account-settings.svelte';
	import ProjectCollection from '$lib/site/project-collection.svelte';
	import Codeblock from '$lib/components/misc/Codeblock.svelte';
	import Selector from '$lib/components/inputs-and-buttons/Selector.svelte';
	import { emotionDefinitions } from '$lib/state/emotion-registry';
	import { page } from '$app/state';
	let mood = $state('happy');
</script>

<svelte:head>
	<title>Loafkit | A cozy workshop for the web</title>
	<meta
		name="description"
		content="Svelte 5 components with room for your own personality. Explore Loafkit UI, mix a flavor, and bring it into your app."
	/>
	<meta property="og:title" content="Loafkit | A cozy workshop for the web" />
	<meta
		property="og:description"
		content="Useful Svelte 5 building blocks with room for your own colors."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:image" content={page.url.origin + '/favicon/favicon-96x96.png'} />
	<meta property="og:url" content={page.url.origin + '/'} />
	<meta name="twitter:card" content="summary" />
	<link rel="canonical" href={page.url.origin + '/'} />
</svelte:head>

<PageContainer pageId="home" maxWidth="78rem">
	<div class="home">
		<header class="home__hero">
			<div class="home__intro">
				<h1>A cozy workshop<br />for the web</h1>
				<p>
					Useful building blocks. A little personality. Loafkit UI gives your Svelte 5 app room to
					feel like yours.
				</p>
				<div class="home__actions">
					<a class="button button--primary" href="/try-it-out/">Try it out</a><a
						class="button"
						href="/docs/getting-started/installation/">Install Loafkit UI</a
					><a class="home__text-link" href="/docs/">Browse the docs</a><a
						class="home__text-link"
						href="https://github.com/ciabidev/loaf-web">Star on GitHub</a
					>
				</div>
			</div>
			<div class="home__welcome">
				<Emoticon emotion="happy" alt="A happy welcome from Loafkit" size="large" /><span
					>Come on in. Make something.</span
				>
			</div>
		</header>
		<div class="home__install">
			<h3>Start with Loafkit UI</h3>
			<Codeblock title="Install Loafkit UI" language="shell" code="npm install @ciabi/loafkit-ui" />
			<p>The component library is available now. The separate Loafkit starter is still planned.</p>
			<a href="/docs/getting-started/installation/">Installation and app setup</a>
		</div>
		<section class="home__showcase" aria-label="Interactive Loafkit examples">
			<Card class="home__conversation" variant="elevated"><AiConversation compact /></Card>
			<Card class="home__artwork" variant="flat"
				><div class="home__mood">
					<div>
						<h2>A face for the moment</h2>
						<p>Keep the message human.</p>
					</div>
					<Emoticon emotion={mood} alt={mood} size="small" />
					<Selector
						id="home-emotion"
						title="Emotion"
						ariaLabel="Choose an emotion"
						selected={mood}
						options={$emotionDefinitions.map((item) => ({ value: item.name, text: item.name }))}
						onSelect={(value) => (mood = value)}
					/>
					<p role="status">{mood}</p>
				</div></Card
			>
			<Card class="home__settings" variant="flat"><AccountSettings /></Card>
			<Card class="home__projects" variant="elevated"><ProjectCollection /></Card>
			<Card class="home__tasks" variant="elevated"><TaskBoard compact /></Card>
			<Card class="home__habits" variant="flat"><HabitGrid /></Card>
			<Card class="home__downloader" variant="flat"><MediaDownloader compact /></Card>
			<Card class="home__recipes" variant="elevated"><RecipeKitchen /></Card>
			<Card class="home__shop" variant="elevated"><StudioShop /></Card>
			<Card class="home__chat" variant="flat"><TeamChat /></Card>
			<Card class="home__media" variant="flat"><MediaBrowser /></Card>
			<Card class="home__books" variant="elevated"><BookTracker /></Card>
		</section>
		<section class="home__start">
			<div>
				<h2>Your app, your flavor.</h2>
				<p>
					Colors flow through the whole library: fields, cards, navigation, and dialogs. Mix your
					own in Try it out and take the matching setup steps with you.
				</p>
				<div class="home__actions">
					<a class="button button--primary" href="/try-it-out/">Make a flavor</a><a
						class="button"
						href="/gallery/">Compare the full set</a
					>
				</div>
			</div>
		</section>
		<footer class="home__footer">
			<a href="https://github.com/ciabidev/loaf-web">Source on GitHub</a><a href="/docs/"
				>Documentation</a
			><a href="/sitemap.xml">Sitemap</a><span
				>Made with love by <a href="https://ciabi.dev">ciabi</a></span
			>
		</footer>
	</div>
</PageContainer>

<style>
	.home {
		padding-block: 2rem 3rem;
	}
	.home__hero {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 2rem;
		padding: clamp(1rem, 3vw, 3rem) 0 4rem;
	}
	.home__intro {
		max-width: 46rem;
	}
	h1 {
		font-size: clamp(2.75rem, 5.8vw, 5.5rem);
		line-height: 1.04;
		letter-spacing: -0.035em;
		margin: 0 0 1.5rem;
		text-wrap: balance;
	}
	.home__intro p {
		max-width: 42ch;
		font-size: 1.15rem;
		line-height: 1.7;
		margin: 0;
	}
	.home__actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}
	.home__text-link {
		padding: 0.5rem;
	}
	.home__welcome {
		display: flex;
		flex-direction: column;
		align-items: center;
		transform: rotate(5deg);
		flex-shrink: 0;
	}
	.home__welcome span {
		font-size: 0.85rem;
	}
	.home__showcase {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 1rem;
		align-items: start;
	}
	.home__showcase > :global(.card) > :global(.card-content.pad) {
		padding: 1.125rem;
	}
	.home__showcase > :global(.card) {
		overflow: visible;
	}
	:global(.card.home__conversation) {
		grid-column: span 9;
	}
	:global(.card.home__artwork) {
		grid-column: span 3;
	}
	:global(.card.home__settings) {
		grid-column: span 5;
	}
	:global(.card.home__projects) {
		grid-column: span 7;
	}
	:global(.card.home__tasks),
	:global(.card.home__downloader),
	:global(.card.home__shop),
	:global(.card.home__books) {
		grid-column: span 7;
	}
	:global(.card.home__habits),
	:global(.card.home__recipes),
	:global(.card.home__chat),
	:global(.card.home__media) {
		grid-column: span 5;
	}
	.home__mood {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		text-align: center;
		gap: 0.625rem;
	}
	.home__mood h2 {
		font-size: 1.25rem;
		line-height: 1.3;
		margin: 0;
	}
	.home__mood p {
		margin: 0.25rem 0 0;
		font-size: 0.9rem;
		line-height: 1.6;
	}
	.home__start {
		display: grid;
		grid-template-columns: 1fr;
		gap: 4rem;
		padding-block: 4rem;
	}
	.home__start h2 {
		font-size: clamp(1.75rem, 3vw, 2.5rem);
		line-height: 1.2;
		margin: 0 0 1rem;
	}
	.home__start p {
		line-height: 1.7;
		max-width: 55ch;
	}
	.home__install {
		margin-bottom: 2rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: 1rem;
	}
	.home__install h3,
	.home__install p {
		margin: 0;
	}
	.home__footer {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		border-top: 1px solid var(--loaf-border-color);
		padding-top: 1.5rem;
		font-size: 0.9rem;
	}
	@media (max-width: 65rem) {
		.home__welcome :global(.emotion) {
			width: 10rem;
			height: 10rem;
		}
		:global(.card.home__conversation) {
			grid-column: span 8;
		}
		:global(.card.home__artwork) {
			grid-column: span 4;
		}
	}
	@media (max-width: 46rem) {
		.home__hero {
			align-items: flex-start;
			gap: 1rem;
			padding-bottom: 2.5rem;
		}
		.home__welcome {
			display: none;
		}
		.home__showcase {
			grid-template-columns: 1fr;
		}
		.home__showcase :global(.card) {
			grid-column: 1;
		}
		.home__start {
			grid-template-columns: 1fr;
			gap: 2rem;
			padding-block: 2.5rem;
		}
		.home__showcase > :global(.card) > :global(.card-content.pad) {
			padding: 1.25rem;
		}
	}
</style>
