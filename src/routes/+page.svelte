<script lang="ts">
	import { resolve } from '$app/paths';
	import PageContainer from '$lib/components/misc/PageContainer.svelte';
	import Card from '$lib/components/misc/Card.svelte';
	import Emoticon from '$lib/components/misc/Emoticon.svelte';
	import AiConversation from '$lib/site/ai-conversation.svelte';
	import MediaDownloader from '$lib/site/media-downloader.svelte';
	import EventForm from '$lib/site/plan-an-event.svelte';
	import HabitGrid from '$lib/site/habit-grid.svelte';
	import RecipeKitchen from '$lib/site/recipe-kitchen.svelte';
	import StudioShop from '$lib/site/studio-shop.svelte';
	import TeamChat from '$lib/site/team-chat.svelte';
	import AnimeManga from '$lib/site/animemanga.svelte';
	import BookTracker from '$lib/site/book-tracker.svelte';
	import ProjectCollection from '$lib/site/project-collection.svelte';
	import Selector from '$lib/components/inputs-and-buttons/Selector.svelte';
	import { emotionDefinitions } from '$lib/state/emotion-registry';
	import { page } from '$app/state';
	import GithubStars from '$components/nav/GithubStars.svelte';
	import FlavorPicker from '$components/nav/FlavorPicker.svelte';
	import Codeblock from '$components/misc/Codeblock.svelte';
	import Input from '$components/inputs-and-buttons/Input.svelte';
	import Markdown from '$components/misc/Markdown.svelte';
	import Checklist from '$components/inputs-and-buttons/Checklist.svelte';
	import Toggle from '$components/inputs-and-buttons/Toggle.svelte';
	import Slider from '$components/inputs-and-buttons/Slider.svelte';
	import Switcher from '$components/inputs-and-buttons/Switcher.svelte';
	import ChatMessage from '$components/misc/ChatMessage.svelte';
	import Field from '$components/misc/field.svelte';
	import FieldLabel from '$components/misc/field-label.svelte';
	import FieldDescription from '$components/misc/field-description.svelte';
	import Tags from '$components/misc/Tags.svelte';
	let mood = $state('confused');
	let homeFlavorChoice = $state('');
	let signupName = $state('');
	let signupEmail = $state('');
	let signupTerms = $state<string[]>([]);
	let signupComplete = $state(false);
	let loginEmail = $state('');
	let loginPassword = $state('');
	let rememberLogin = $state(true);
	let loginMessage = $state('');
	let rsvpChoice = $state('yes');
	let rsvpNeeds = $state<string[]>([]);
	let rsvpMessage = $state('');
	let readingTitle = $state('');
	let readingFormat = $state('ebook');
	let readingShelf = $state([{ title: 'the creative act', format: 'ebook' }]);
	let groceryDraft = $state('');
	let groceryItems = $state([{ id: 'lemons', label: 'lemons' }, { id: 'oats', label: 'rolled oats' }]);
	let groceryChecked = $state<string[]>([]);
	let expenseAmount = $state('84');
	let expensePeople = $state(3);
	let supportTopic = $state('delivery');
	let supportPriority = $state('normal');
	let supportDetails = $state('');
	let supportSent = $state(false);
	let tripTrail = $state('river');
	let packedItems = $state(['water']);
	let recipeName = $state('lentil soup');
	let recipeServings = $state(4);
	let recipeBaseServings = $state(4);
	let noteTitle = $state('');
	let noteBody = $state('a small update for the neighborhood garden.');
	let noteChannel = $state('private');
	let notePublished = $state(false);
	let splitAmount = $derived((Number(expenseAmount || 0) / expensePeople).toFixed(2));
	let scaledServings = $derived((recipeServings / Math.max(1, Number(recipeBaseServings) || 1)).toFixed(1));

	function addReading() {
		if (!readingTitle.trim()) return;
		readingShelf = [...readingShelf, { title: readingTitle.trim(), format: readingFormat }];
		readingTitle = '';
	}

	function addGroceryItem() {
		const label = groceryDraft.trim();
		if (!label) return;
		groceryItems = [...groceryItems, { id: `${label}-${groceryItems.length}`, label }];
		groceryDraft = '';
	}
	let markdown = $state(`## installation

you'll need a Svelte 5 app and Node 24 or higher

\`\`\`sh
npm install @ciabi/loafkit-ui
\`\`\`
`)
</script>

<svelte:head>
	<title>loafkit | a cozy workshop for the web</title>
	<meta
		name="description"
		content="svelte 5 components with room for personality. explore loafkit ui, mix a flavor, and bring it into your app."
	/>
	<meta property="og:title" content="loafkit | the web in a cozy bread basket" />
	<meta
		property="og:description"
		content="useful svelte 5 building blocks with room for your own colors."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:image" content={page.url.origin + '/favicon/favicon-96x96.png'} />
	<meta property="og:url" content={page.url.origin + '/'} />
	<meta name="twitter:card" content="summary" />
	<link rel="canonical" href={page.url.origin + '/'} />
</svelte:head>

<PageContainer pageId="home" class="home">
		<header class="home__hero">
			<div class="home__intro">
				<h1>add flavor to your site</h1>
				<p><strong>loafkit</strong> is the web in a cozy bread basket</p>
				<div class="home__actions">
					<a class="loaf-button loaf-primary" href={resolve('try-it-out/')}>try it out</a>
					<a class="loaf-button" href={resolve('docs/getting-started/installation/')}>docs & installation</a>
					<GithubStars repository="ciabi/loafkit"></GithubStars>
				</div>
			</div>
			<div class="home__welcome">
				<Emoticon emotion="hello" alt="a happy welcome from loafkit" size="large" />
				<span>welcome!</span>
			</div>
		</header>

		<p class="loaf-subtext" style="font-size: 0.95em;">
			ℹ️ everything here is simulated for ui examples, nothing real happens
		</p>

		<section class="home__showcase" aria-label="interactive loafkit examples">
			<div class="home__showcase-column">
				<Card class="home__conversation" variant="elevated" style="background: var(--loaf-surface)">
					<AiConversation compact />
				</Card>

				<Card class="home__artwork" variant="elevated" style="background: var(--loaf-surface)">
					<div class="home__mood">
						<div>
							<h2>how are you feeling today?</h2>
						</div>
						<Emoticon emotion={mood} alt={mood} size="small" />
						<Selector
							id="home-emotion"
							label="mood"
							aria-label="choose an emotion"
							selected={mood}
							options={$emotionDefinitions.map((item) => ({
								value: item.name,
								label: item.name.toLowerCase()
							}))}
							onValueChange={(value) => (mood = value)}
						/>
					</div>
				</Card>

				<Card variant="elevated" style="background: var(--loaf-surface)">
					<FlavorPicker
						pickerOnly
						title="flavor picker"
						description="themes are what we call flavors"
						selected={homeFlavorChoice}
					/>
				</Card>

				<Card class="home__projects" variant="elevated" style="background: var(--loaf-surface)">
					<ProjectCollection />
				</Card>

				<Card class="home__tasks" variant="elevated" style="background: var(--loaf-surface)">
					<EventForm compact />
				</Card>

				<Card class="home__habits" variant="elevated" style="background: var(--loaf-surface)">
					<HabitGrid compact />
				</Card>

<Card variant="elevated" style="background: var(--loaf-surface)">
					<div style="">
						<Input multiline  bind:value={markdown} rows={5} />
						<hr class="loaf-md loaf-full" />
						<Markdown source={markdown} />
					</div>
				</Card>

				
			</div>

			<div class="home__showcase-column">
				<Card class="home__downloader" variant="elevated" style="background: var(--loaf-surface)">
					<MediaDownloader compact />
				</Card>

				<Card class="home__recipes" variant="elevated" style="background: var(--loaf-surface)">
					<RecipeKitchen compact />
				</Card>

				<Card class="home__shop" variant="elevated" style="background: var(--loaf-surface)">
					<StudioShop compact />
				</Card>

				<Card class="home__chat" variant="elevated" style="background: var(--loaf-surface)">
					<TeamChat compact />
				</Card>

				<Card class="home__media" variant="elevated" style="background: var(--loaf-surface)">
					<AnimeManga compact />
				</Card>

				<Card class="home__books" variant="elevated" style="background: var(--loaf-surface)">
					<BookTracker compact />
				</Card>

				
		</section>

		<footer class="home__footer">
			<a href="https://github.com/ciabi/loafkit">source on github</a>
			<a href={resolve('gallery/')}>component gallery</a>
			<a href={resolve('sitemap.xml')}>sitemap</a>
			<span>made with love by <a href="https://ciabi.dev">ciabi</a></span>
		</footer>
</PageContainer>

<style>
	:global(#home) {
		padding: 50px;
		background: linear-gradient(180deg, var(--loaf-surface) 10%, var(--loaf-surface-secondary) 40%);
				padding-block: 2rem 3rem;

	}
	
	.home__hero {
		display: flex;
		justify-content: center;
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
	.home__demo-note {
		font-size: 0.85rem;
		line-height: 1.6;
		margin-block: 0 1rem;
	}
	.home__showcase {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		align-items: start;
	}
	.home__showcase-column {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
	}
	.home__showcase-column > :global(.card) > :global(.card-content.pad) {
		padding: 1.125rem;
	}
	.home__showcase-column > :global(.card) {
		min-width: 0;
		overflow: visible;
	}
	.home__mood {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		text-align: center;
		gap: 0.625rem;
	}
	:global(.home__developer-showcase) h2 {
		font-size: 1.1rem;
		line-height: 1.3;
		margin: 0 0 0.75rem;
	}
	.home__signup form {
		display: grid;
		gap: 0.5rem;
	}
	.home__footer {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		border-top: 1px solid var(--loaf-border-color);
		padding-block: 1.5rem;
		margin-top: 2rem;
		font-size: 0.9rem;
	}

	@media (max-width: 60rem) {
		:global(#home) {
			padding: 1rem;
		}
		.home__hero {
			align-items: flex-start;
			gap: 1rem;
			padding-bottom: 2.5rem;
		}
		.home__welcome {
			display: none;
		}
	
		.home__showcase {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__showcase-column > :global(.card) > :global(.card-content.pad) {
			padding: 1.25rem;
		}
	}
</style>
