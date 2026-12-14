<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import HomeWorkshop from '$lib/site/home-workshop.svelte';
	import { reveal } from '$lib/site/reveal';
	import Steps from '$lib/components/misc/Steps.svelte';
	import Codeblock from '$lib/components/misc/Codeblock.svelte';
	const setupCode = `import '@ciabi/loafkit-ui/app.css';
import { Card } from '@ciabi/loafkit-ui';`;
	const bannerOnly = $derived(page.url.pathname.startsWith('/banner'));
	const hero = $derived(!bannerOnly);
	
	import Card from '$lib/components/misc/Card.svelte';
	import Tags from '$lib/components/misc/Tags.svelte';
	import Emoticon from '$lib/components/misc/Emoticon.svelte';
	import ChatMessage from '$lib/components/misc/ChatMessage.svelte';
	import Field from '$lib/components/misc/field.svelte';
	import FieldLabel from '$lib/components/misc/field-label.svelte';
	import FieldDescription from '$lib/components/misc/field-description.svelte';
	import Input from '$lib/components/inputs-and-buttons/Input.svelte';
	import ColorPicker from '$lib/components/inputs-and-buttons/ColorPicker.svelte';
	import Selector from '$lib/components/inputs-and-buttons/Selector.svelte';
	import Checklist from '$lib/components/inputs-and-buttons/Checklist.svelte';
	import Slider from '$lib/components/inputs-and-buttons/Slider.svelte';
	import Switcher from '$lib/components/inputs-and-buttons/Switcher.svelte';
	import Toggle from '$lib/components/inputs-and-buttons/Toggle.svelte';
	import { getFlavor } from '$lib/state/flavor-registry';
	import PlayIcon from '@iconify-svelte/hugeicons/play';
	import PauseIcon from '@iconify-svelte/hugeicons/pause';
	import NextIcon from '@iconify-svelte/hugeicons/next';
	import PreviousIcon from '@iconify-svelte/hugeicons/previous';
	import ArrowIcon from '@iconify-svelte/hugeicons/arrow-up-right-01';
	import LeafIcon from '@iconify-svelte/hugeicons/leaf-01';
	import MoonIcon from '@iconify-svelte/hugeicons/moon-02';
	import art from '$lib/assets/flavorartwork/alabasta.jpg';
	import albumArt from '$lib/assets/flavorartwork/onigashima.jpg';
	import happy from '$lib/assets/emotions/happy.png';
	import wheat from '$lib/assets/pfps/wheat.jpg';
	import GithubStars from '$components/nav/GithubStars.svelte';
	import LoveNote from '$components/misc/LoveNote.svelte';
	let playing = $state(false);
	let position = $state(42);
	let garden = $state(['water', 'herbs']);
	let day = $state('thu');
	let quiet = $state(true);
	let volume1 = $state(65);
	let volume2 = $state(65);

	let soundscape = $state('snow');
	let deployed = $state(false);
	let joined = $state(false);
	let liked = $state(false);
	let track = $state(0);
	let paletteUse = $state('journal');
	let accent = $state(getFlavor('skypiea')!.cssVariables['--loaf-accent']);
	let secondary = $state(getFlavor('skypiea')!.cssVariables['--loaf-accent-secondary']);
	let note = $state(
		'it’s christmas time! even though it’s been rainy for us lately, the snow is right on the horizon, just like this loafkit update.'
	);
	let bringing = $state('lemonade & an ice chest');
	const tracks = ['shiki no uta'];
	const elapsed = $derived(Math.round(position * 2));
	function theme(name: string) {
		return Object.entries(getFlavor(name)!.cssVariables)
			.map(([key, value]) => `${key}:${value}`)
			.join(';');
	}
</script>

<svelte:head>
	{#if !bannerOnly}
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
	{/if}
</svelte:head>

<div class="home">
	<section
		class="banner"
		class:banner--hero={hero}
		data-flavor-type="light"
		aria-label="loafkit component banner"
	>
		<div class="banner__grid">
			<section
				class="banner__theme banner__music"
				data-flavor-type="dark"
				style={theme('onigashima')}
				aria-label="music player in onigashima"
			>
				<Card variant="elevated" padded={false} class="banner__card">
					<div class="banner__scene">
						<div class="banner__row">
							<h2>on repeat</h2>
							<Tags tags={[{ name: 'late afternoon' }]} />
						</div>
						<div class="banner__album">
							<img src={albumArt} alt="onigashima album artwork" />
							<div>
								<h3>{tracks[track % tracks.length]}</h3>
								<p>MINMI</p>
								<Tags tags={[{ name: 'lo-fi' }, { name: 'j-pop' }]} />
							</div>
						</div>
						<Slider aria-label="track position" min={0} max={100} step={1} bind:value={position} />
						<div class="banner__row">
							<span class="banner__small"
								>{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} / 3:20</span
							>
							<div class="banner__transport">
								<button
									type="button"
									class="loaf-button"
									aria-label="previous track"
									onclick={() => {
										track = (track + 2) % 3;
										position = 0;
									}}><PreviousIcon /></button
								>
								<button
									type="button"
									class="loaf-button loaf-primary"
									aria-label={playing ? 'pause' : 'play'}
									onclick={() => (playing = !playing)}
									>{#if playing}<PauseIcon />{:else}<PlayIcon />{/if}</button
								>
								<button
									type="button"
									class="loaf-button"
									aria-label="next track"
									onclick={() => {
										track = (track + 1) % 3;
										position = 0;
									}}><NextIcon /></button
								>
							</div>
						</div>
					</div>
				</Card>
			</section>

			<section
				class="banner__theme banner__palette"
				data-flavor-type="light"
				style={theme('skypiea')}
				aria-label="palette workshop in skypiea"
			>
				<Card variant="elevated" padded={false} class="banner__card"
					><div class="banner__scene">
						<div class="banner__row">
							<h2>a flavor of your own</h2>
							<Emoticon emotion="happy" style="width: 38px; height: 38px;" />
						</div>
						<Selector
							label="making colors for"
							aria-label="palette project"
							bind:selected={paletteUse}
							options={[
								{ value: 'journal', label: 'a one piece desktop' },
								{ value: 'garden', label: 'my obsidian workspace' },
								{ value: 'studio', label: 'blender studio' }
							]}
						/>
						<div class="banner__colors">
							<Field
								><FieldLabel htmlFor="banner-accent">accent</FieldLabel><ColorPicker
									id="banner-accent"
									aria-label="palette accent"
									bind:value={accent}
								/></Field
							>
							<Field
								><FieldLabel htmlFor="banner-secondary">secondary</FieldLabel><ColorPicker
									id="banner-secondary"
									aria-label="palette secondary"
									bind:value={secondary}
								/></Field
							>
						</div>
					</div></Card
				>
			</section>

			<section
				class="banner__theme banner__garden"
				data-flavor-type="light"
				style={theme('elbaph')}
				aria-label="garden checklist in elbaph"
			>
				<Card variant="elevated" padded={false} class="banner__card"
					><div class="banner__scene">
						<div class="banner__row">
							<h2>japan trip</h2>
							<LeafIcon width="26" height="26" />
						</div>
						<Checklist
							legend="packing list"
							summary
							items={[
								{ id: 'laptop', label: 'a laptop' },
								{ id: 'credit', label: 'credit/debit cards and some cash' },
								{
									id: 'seeds',
									label: 'photo ID and passport',
									description: 'plus copies or digital backup'
								}
							]}
							bind:value={garden}
						/>
					</div></Card
				>
			</section>

			<section
				class="banner__theme banner__note"
				data-flavor-type="light"
				style={theme('alabasta')}
				aria-label="quick note in alabasta"
			>
				<Card variant="elevated" padded={false} class="banner__card"
					><div class="banner__scene">
						<div class="banner__row">
							<h2>a notepad for later</h2>
							<Emoticon emotion="strawhat" style="width: 50px; height: 50px;" />
						</div>
						<Field
							><FieldLabel htmlFor="banner-note">sunday plans</FieldLabel><Input
								id="banner-note"
								multiline
								rows={4}
								bind:value={note}
								aria-describedby="banner-note-help"
							/><FieldDescription id="banner-note-help">made with love by ciabi</FieldDescription
							></Field
						>
					</div></Card
				>
			</section>

			<header
				class="banner__brand banner__theme"
				data-flavor-type="light"
			>
				<div class="banner__wordmark">
					<img src="/favicon/favicon.svg" alt="ciabi" width="96" height="96" /><h1>loafkit</h1>
				</div>
				<p>the web in a cozy bread basket</p>
				<nav class="home__links" aria-label="get started">
			<a class="loaf-button loaf-primary" href="#examples">try the examples</a><a
				class="loaf-button"
				href={resolve('/docs/[...slug]', { slug: 'getting-started/installation' })}
				>docs & installation</a
			><GithubStars repository="ciabi/loafkit" />
		</nav>
			</header>

			<section
				class="banner__theme banner__release"
				data-flavor-type="light"
				style={theme('alabasta')}
				aria-label="release preview in alabasta"
			>
				<Card variant="elevated" padded={false} class="banner__card"
					><div class="banner__scene">
						<div class="banner__row">
							<h2>ready when you are</h2>
						</div>
						<Codeblock title="little-garden / main" code="npm run build" language="sh" />
						<Tags
							tags={[
								{
									name: deployed ? 'preview is live' : 'checks passed',
									color: 'var(--loaf-accent-secondary)'
								},
								{ name: 'built in 1.2s' }
							]}
						/>
						<button
							type="button"
							class="loaf-button loaf-primary banner__action"
							onclick={() => (deployed = !deployed)}
							>{deployed ? 'back to preview' : 'publish preview'}<ArrowIcon
								width="18"
								height="18"
							/></button
						>
					</div></Card
				>
			</section>

			<section
				class="banner__theme banner__chat"
				data-flavor-type="light"
				style={theme('romance dawn')}
				aria-label="conversation in romance dawn"
			>
				<Card variant="elevated" padded={false} class="banner__card"
					><div class="banner__scene">
						<div class="banner__row">
							<h2>ciabi.dev/egghead</h2>
							<Tags tags={[{ name: '2 around' }]} />
						</div>
						<div class="banner__messages">
							<ChatMessage author="sam" avatarSrc={happy} timestamp="14:02"
								><p>what if the internet actually felt free again?</p></ChatMessage
							>
							<ChatMessage author="wheat" avatarSrc={wheat} timestamp="14:03"
								><p>yeah<br />let's build that</p>
								{#snippet actions()}<button
										type="button"
										class="loaf-button banner__reaction"
										style=" background-color: color-mix(in srgb, var(--loaf-accent) 40%, transparent);"
										aria-pressed={liked}
										onclick={() => (liked = !liked)}>{liked ? '💖 3' : '💖 2'}</button
									>{/snippet}
							</ChatMessage>
						</div>
					</div></Card
				>
			</section>

			<section
				class="banner__theme banner__booking"
				data-flavor-type="light"
				style={theme('romance dawn')}
				aria-label="picnic planning in romance dawn"
			>
				<Card
					variant="elevated"
					padded={false}
					class="banner__card"
					style={`background: linear-gradient(90deg, transparent -30%, var(--loaf-surface) 60%), url("${art}") center / cover;`}
					><div class="banner__booking-layout">
						<div class="banner__scene">
							<div class="banner__row">
								<h2>somewhere sunny</h2>
								<Tags tags={[{ name: 'you’re invited' }]} />
							</div>
							<p>weekend at the beach</p>
							<Switcher aria-label="picnic day" fullWidth
								>{#each ['wed', 'thu', 'fri'] as option (option)}<button
										type="button"
										class:loaf-active={day === option}
										aria-pressed={day === option}
										onclick={() => (day = option)}>{option}</button
									>{/each}</Switcher
							>
							<Field
								><FieldLabel htmlFor="banner-bringing">i’m bringing</FieldLabel><Input
									id="banner-bringing"
									bind:value={bringing}
								/></Field
							>
							<button
								type="button"
								class="loaf-button loaf-primary banner__action"
								onclick={() => (joined = !joined)}
								>{joined ? `see you on ${day}!` : 'save me a spot'}<ArrowIcon
									width="18"
									height="18"
								/></button
							>
						</div>
					</div></Card
				>
			</section>

			<section
				class="banner__theme banner__settings"
				data-flavor-type="light"
				style={theme('elbaph')}
				aria-label="preferences in elbaph"
			>
				<Card variant="elevated" padded={false} class="banner__card"
					><div class="banner__scene">
						<div class="banner__row">
							<h2>your kind of quiet</h2>
							<MoonIcon width="24" height="24" />
						</div>
						<Toggle
							label="do not disturb"
							checked={quiet}
							fullWidth
							onclick={() => {
								quiet = !quiet;
							}}
						/>
						<Selector
							label="soundscape"
							aria-label="ambient soundscape"
							bind:selected={soundscape}
							options={[
								{ value: 'snow', label: 'snowing in elbaph' },
								{ value: 'forest', label: 'a walk through the forest' },
								{ value: 'cafe', label: 'the corner café' }
							]}
						/>
						<div style="display: flex; flex-direction: row;">
							<Slider label="campfire" min={0} max={100} step={1} bind:value={volume1} showInput />
							<Slider label="wind" min={0} max={100} step={1} bind:value={volume2} showInput />
						</div>
						<Tags
							tags={[
								{
									name: quiet ? 'a little time to yourself' : 'you’re open to company',
									color: 'var(--loaf-surface-secondary)'
								}
							]}
						/>
					</div></Card
				>
			</section>
		</div>
	</section>
	{#if !bannerOnly}
		
		<div id="examples" use:reveal><HomeWorkshop /></div>
		<section class="home__installation" aria-labelledby="installation-title" use:reveal>
			<h2 id="installation-title">bring a little loafkit home</h2>
			<p>start with your Svelte 5 app.</p>
			{#snippet install()}<Codeblock
					title="in your project"
					language="sh"
					code="npm install @ciabi/loafkit-ui"
				/>{/snippet}
			{#snippet setup()}<p>
					import app.css once in your root layout or entry point. it includes the component styles,
					reset and fonts.
				</p>
				<Codeblock title="inside your script" language="typescript" code={setupCode} />{/snippet}
			{#snippet use()}<Codeblock
					title="your first component"
					language="svelte"
					code={`<Card title="welcome to loafkit!">
	<p>cards can contain anything you want </p>
</Card>`}
				/>
				<p>
					<a href={resolve('/docs/[...slug]', { slug: 'getting-started/installation' })}
						>installation & setup</a
					>
					has the individual style imports too. <a href={resolve('/try-it-out')}>the workshop</a> generates
					setup for your flavor.
				</p>{/snippet}
			<Steps
				steps={[
					{ id: 'install', title: 'installation', children: install },
					{ id: 'setup', title: 'load the styles', children: setup },
					{ id: 'use', title: '', children: use }
				]}
			/>
		</section>
		<footer class="home__footer" use:reveal>
			<LoveNote sticky={false} />
		</footer>
	{/if}
</div>

<style>
	.home {
		min-width: 0;
		background: var(--loaf-surface);
	}
	.home__links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
		align-items: center;
	}
	.home__installation {
		max-width: 58rem;
		margin: 3rem auto;
		padding: 1.5rem;
	}
	.home__installation h2 {
		font-size: clamp(2rem, 4vw, 3rem);
		line-height: 1.1;
		padding: 0;
	}
	.home__installation > p {
		margin-bottom: 2rem;
	}
	.home__footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1.5rem;
		padding: 2rem;
		border-top: 1px solid var(--loaf-border-color);
		font-size: 0.9rem;
	}
	.banner--hero {
		overflow: clip;
	}

	.banner--hero .banner__brand {
		position: relative;
		z-index: 1;
	}

	@media (max-width: 640px) {
		.banner--hero .banner__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.banner--hero .banner__grid > section {
			display: none;
		}
		.banner--hero .banner__grid > .banner__palette,
		.banner--hero .banner__grid > .banner__garden {
			display: block;
			grid-column: 1 / -1;
		}
		.banner--hero .banner__brand {
			min-width: 0;
		}
	}

	:global(html:has(.banner:not(.banner--hero))),
	:global(body:has(.banner:not(.banner--hero))) {
		height: auto;
		overflow: auto;
	}
	.banner {
		font-family: var(--loaf-text-font);
		min-height: 100svh;
		padding: 28px;
		display: grid;
		place-items: center;
	}
	.banner__grid {
		width: min(100%, 1544px);
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 16px;
	}
	.banner__theme {
		/* NOTE TO SELF: polish the style override system bc this is tedious asl */
		--loaf-text-muted: color-mix(in srgb, var(--loaf-text) 50%, transparent);
		--loaf-border-color: color-mix(in srgb, var(--loaf-text) 6%, transparent);
		--loaf-button-stroke: var(--loaf-border-color);
		--loaf-button-default-background: var(--loaf-surface-secondary);
		--loaf-button-elevated-background: var(--loaf-button-default-background);
		--loaf-card-background: var(--loaf-surface);
		--loaf-card-stroke: var(--loaf-border-color);
		--loaf-shadow-md: var(--loaf-shadow-color) 0 10px 28px 0;
		--loaf-card-box-shadow: var(--loaf-shadow-md);
		--loaf-button-box-shadow: var(--loaf-shadow-md);
		--loaf-toggle-bg-enabled: var(--loaf-accent);
		--loaf-input-focus-stroke: var(--loaf-text);
		--loaf-focus-ring: var(--loaf-accent);
		--loaf-code-bg: color-mix(in srgb, var(--loaf-surface-secondary) 18%, black);
		color: var(--loaf-text);
		min-width: 0;
	}
	.banner__theme[data-flavor-type='dark'] {
		--loaf-code-bg: color-mix(in srgb, var(--loaf-surface-secondary) 60%, black);
	}
	.banner__theme :global(.banner__card) {
		height: 100%;
	}
	.banner__scene {
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		height: 100%;
	}
	.banner__scene h2 {
		font-size: 19px;
		line-height: 1.15;
		letter-spacing: -0.025em;
		padding: 0;
		font-weight: 750;
	}
	.banner__scene h3 {
		font-size: 18px;
		line-height: 1.2;
	}
	.banner__scene p {
		font-size: 14px;
		margin: 0;
	}
	.banner__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.banner__small {
		font-size: 12px;
		color: var(--loaf-text-muted);
		font-variant-numeric: tabular-nums;
	}
	.banner__music,
	.banner__palette,
	.banner__garden,
	.banner__chat,
	.banner__booking,
	.banner__settings {
		grid-column: span 4;
	}
	.banner__note,
	.banner__release {
		grid-column: span 3;
	}
	.banner__brand {
		grid-column: span 6;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: 14px;
		padding: 28px 0;
	}
	.banner__wordmark {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.banner__wordmark img {
		width: clamp(64px, 6vw, 96px);
		height: auto;
		object-fit: contain;
	}
	.banner__brand h1 {
		font-size: clamp(76px, 7.5vw, 116px);
		line-height: 1;
		font-weight: 850;
		padding: 0;
	}
	.banner__brand p {
		margin: 0 0 4px;
		font-size: 20px;
	}
	.banner__brand :global(.tags-container) {
		justify-content: center;
		gap: 6px;
	}
	.banner__album {
		display: flex;
		align-items: center;
		gap: 18px;
	}
	.banner__album > img {
		width: 76px;
		height: 76px;
		object-fit: cover;
		border-radius: var(--loaf-radius-md);
	}
	.banner__album > div {
		display: grid;
		gap: 7px;
	}
	.banner__transport {
		display: flex;
		gap: 6px;
	}
	.banner__transport button {
		padding: 8px 12px;
		display: flex;
	}
	.banner__transport :global(svg) {
		width: 18px;
		height: 18px;
	}
	.banner__colors {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
	}
	.banner__colors :global(.color-picker__trigger) {
		width: 100%;
	}
	.banner__action {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		width: 100%;
		margin-top: auto;
	}
	.banner__release .banner__scene {
		gap: 8px;
	}
	.banner__messages {
		display: grid;
	}
	.banner__reaction {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		padding: 6px 10px;
	}
	.banner__reaction span {
		color: var(--loaf-text-muted);
	}
	.banner__booking-layout {
		display: grid;
		grid-template-columns: 92px minmax(0, 1fr);
		height: 100%;
	}
	.banner__booking .banner__scene {
		grid-column: 2;
		padding: 18px 16px;
		gap: 10px;
	}
	.banner__booking .banner__row {
		flex-wrap: wrap;
		gap: 6px;
	}
	@media (min-width: 1200px) {
		.banner__grid {
			grid-template-rows: 254px 266px 286px;
		}
	}
	@media (max-width: 1199px) {
		.banner {
			padding: 18px;
		}
		.banner__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.banner__theme {
			grid-column: span 1;
		}
		.banner__brand {
			grid-column: 1 / -1;
			grid-row: 1;
			min-height: 240px;
		}
		.banner__brand h1 {
			font-size: 96px;
		}
		.banner__scene {
			min-height: 260px;
		}
	}
	@media (max-width: 640px) {
		.banner {
			padding: 12px;
		}
		.banner__grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}
		.banner__brand h1 {
			font-size: 76px;
		}
		.banner__brand p {
			font-size: 17px;
		}
		.banner__brand :global(.tag) {
			font-size: 12px;
		}
	}
</style>
