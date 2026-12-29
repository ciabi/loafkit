<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import HomeWorkshop from '$lib/site/workshop/home-workshop.svelte';
	import { reveal } from '$lib/site/shell/reveal';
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
	import { onMount } from 'svelte';
	import Flavor from '$lib/components/layout/Flavor.svelte';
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
	let surface = $state(getFlavor('skypiea')!.cssVariables['--loaf-surface']);
	let note = $state(
		'it’s christmas time! even though it’s been rainy for us lately, the snow is right on the horizon, just like this loafkit update.'
	);
	let bringing = $state('lemonade & an ice chest');
	const elapsed = $derived(Math.round(position * 2));
	// the marquee scrolls the strip itself instead of transforming the track: a transformed
	// ancestor would break the fixed-position popovers (ColorPicker) inside the cards
	let strip = $state<HTMLElement | undefined>();
	let cloneGroup = $state<HTMLElement | undefined>();
	onMount(() => {
		const marquee = strip;
		const clone = cloneGroup;
		if (!marquee || !clone) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const speed = 40; // px per second
		let frame = 0;
		let last: number | undefined;
		const step = (time: number) => {
			const delta = last === undefined ? 0 : Math.min(time - last, 64);
			last = time;
			// pausing keeps the controls usable while the pointer or focus is inside
			if (!marquee.matches(':hover') && !marquee.matches(':focus-within')) {
				const cycle = marquee.scrollWidth - clone.offsetWidth;
				if (cycle > 0) marquee.scrollLeft = (marquee.scrollLeft + (speed * delta) / 1000) % cycle;
			}
			frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	});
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
		<header class="banner__brand" data-flavor-type="light">
			<div class="banner__wordmark">
				<img src="/favicon/favicon.svg" alt="ciabi" width="96" height="96" />
				<h1>loafkit</h1>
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
		<div class="banner__strip-wrap">
			<div class="banner__strip" bind:this={strip}>
				<div class="banner__track">
					<div class="banner__group">{@render bannerCards()}</div>
					<div class="banner__group banner__group--clone" bind:this={cloneGroup} aria-hidden="true" inert>
						{@render bannerCards('-clone')}
					</div>
				</div>
			</div>
		</div>
	</section>
	{#snippet bannerCards(suffix: string = '')}
		<Flavor name="onigashima">
		<section class="banner__section banner__music" aria-label="music player in onigashima">
			<Card variant="elevated" class="banner__card" title="favorites">
				<Tags tags={[{ name: 'now playing' }]} />
				<div class="banner__album">
					<img src={albumArt} alt="onigashima album artwork" />
					<div>
						<h3>shiki no uta</h3>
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
			</Card>
		</section>
		</Flavor>

		<Flavor name="skypiea" colors={{ '--loaf-accent': accent, '--loaf-accent-secondary': secondary, '--loaf-surface': surface}}>
		<section class="banner__section banner__palette" aria-label="palette workshop in skypiea">
			<Card variant="elevated" class="banner__card" title="a flavor of your own">
				{#snippet icon()}
					<Emoticon emotion="happy" style="width: 38px; height: 38px;" />
				{/snippet}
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
							id={`banner-accent${suffix}`}
							aria-label="palette accent"
							bind:value={accent}
						/></Field
					>
					<Field
						><FieldLabel htmlFor="banner-secondary">secondary</FieldLabel><ColorPicker
							id={`banner-secondary${suffix}`}
							aria-label="palette secondary"
							bind:value={secondary}
						/></Field
					>
					<Field
						><FieldLabel htmlFor="banner-surface">surface bg</FieldLabel><ColorPicker
							id={`banner-surface{suffix}`}
							aria-label="palette secondary"
							bind:value={surface}
						/></Field
					>
				</div>
			</Card>
		</section>
		</Flavor>

		<Flavor name="elbaph">
		<section class="banner__section banner__garden" aria-label="garden checklist in elbaph">
			<Card variant="elevated" class="banner__card" title="japan trip">
				{#snippet icon()}
					<LeafIcon width="26" height="26" />
				{/snippet}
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
			</Card>
		</section>
		</Flavor>

		<Flavor name="alabasta">
		<section class="banner__section banner__note" aria-label="quick note in alabasta">
			<Card variant="elevated" class="banner__card" title="a notepad for later">
				{#snippet icon()}
					<Emoticon emotion="strawhat" style="width: 50px; height: 50px;" />
				{/snippet}
				<Field
					><FieldLabel htmlFor="banner-note">sunday plans</FieldLabel><Input
						id={`banner-note${suffix}`}
						multiline
						rows={4}
						bind:value={note}
						aria-describedby={`banner-note-help${suffix}`}
					/><FieldDescription id={`banner-note-help${suffix}`}
						>made with love by ciabi</FieldDescription
					></Field
				>
			</Card>
		</section>
		</Flavor>

		<Flavor name="alabasta">
		<section class="banner__section banner__release" aria-label="release preview in alabasta">
			<Card variant="elevated" class="banner__card" title="ready when you are">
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
			</Card>
		</section>
		</Flavor>

		<Flavor name="romance dawn">
		<section class="banner__section banner__chat" aria-label="conversation in romance dawn">
			<Card variant="elevated" class="banner__card" title="ciabi.dev/egghead">
				<Tags tags={[{ name: '2 around' }]} />
				<div class="banner__messages">
					<ChatMessage author="wheat" avatarSrc={wheat} timestamp="14:02"
						><p>Yo given current state of the game i doubt anyone will participate in festival this year
</p></ChatMessage
					>
					<ChatMessage author="sin" avatarSrc={happy} timestamp="14:03"
						><p>ngl id have to agree tho
<br />just wait for the new update</p>
						{#snippet actions()}<button
								type="button"
								class="loaf-button banner__reaction"
								style="background-color: color-mix(in srgb, var(--loaf-accent) 0%, transparent); font-weight: var(--loaf-body-font-weight);"
								aria-pressed={liked}
								onclick={() => (liked = !liked)}>{liked ? '💔 3' : '💔 2'}</button
							>{/snippet}
					</ChatMessage>
				</div>
			</Card>
		</section>
		</Flavor>

		<Flavor name="romance dawn">
		<section class="banner__section banner__booking" aria-label="picnic planning in romance dawn">
			<Card
				variant="elevated"
				class="banner__card" title="somewhere sunny"
				style={`background: linear-gradient(90deg, transparent -30%, var(--loaf-surface) 60%), url("${art}") center / cover;`}
			>
				<Tags tags={[{ name: 'you’re invited' }]} />
				<Switcher aria-label="picnic day" fullWidth
					>{#each ['fri', 'sat', 'sun'] as option (option)}<button
							type="button"
							class:loaf-active={day === option}
							aria-pressed={day === option}
							onclick={() => (day = option)}>{option}</button
						>{/each}</Switcher
				>
				<Field
					><FieldLabel htmlFor="banner-bringing">i’m bringing</FieldLabel><Input
						id={`banner-bringing${suffix}`}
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
			</Card>
		</section>
		</Flavor>

		<Flavor name="elbaph">
		<section class="banner__section banner__settings" aria-label="preferences in elbaph">
			<Card variant="elevated" class="banner__card" title="focus settings">
				{#snippet icon()}
					<MoonIcon width="24" height="24" />
				{/snippet}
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
			</Card>
		</section>
		</Flavor>
	{/snippet}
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
			{#snippet setup()}
			<div class="loaf-paragraph-text"><p>
					import app.css once in your root layout or entry point. it includes the component styles,
					reset and fonts.
				</p>

				<Codeblock title="inside your script" language="typescript" code={setupCode} /></div>{/snippet}
			{#snippet use()}<Codeblock
					title="your first component"
					language="svelte"
					code={`<Card title="welcome to loafkit!">
	<p>cards can contain anything you want </p>
</Card>`}
				/>
				<span class="loaf-subtext">
					see <a href={resolve('/docs/[...slug]', { slug: 'getting-started/installation' })}
						>installation & setup</a
					>
				for individual style imports. build your own flavor in <a href={resolve('/workshop')}>the workshop</a>
				</span>{/snippet}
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

	:global(html:has(.banner:not(.banner--hero))),
	:global(body:has(.banner:not(.banner--hero))) {
		height: auto;
		overflow: auto;
	}
	.banner {
		font-family: var(--loaf-font-family-text);
		min-height: 100svh;
		padding: 28px;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}
	/* auto margins center when there's room, but don't clip the top when there isn't */
	.banner__brand {
		margin-top: auto;
	}
	/*
	 * The fade lives on this wrapper, not on .banner__strip: an absolutely
	 * positioned child of a scroll container scrolls with the content, which
	 * dragged the fade across the marquee as a hard band. The wrapper never
	 * scrolls, so the fade stays pinned to the visible edges.
	 */
	.banner__strip-wrap {
		position: relative;
	}
	.banner__strip-wrap::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		/*
		 * Edge fade as an overlay instead of mask-image: a mask clips the whole paint
		 * tree, including fixed-position popovers (ColorPicker), which would get
		 * faded out at the strip edges. The overlay paints under the popover's
		 * z-index, so the picker floats over the fade.
		 */
		background:
			linear-gradient(to right, var(--loaf-surface), transparent 4%),
			linear-gradient(to left, var(--loaf-surface), transparent 4%);
	}
	.banner__strip {
		overflow: scroll;
		/* room so card shadows aren't clipped by the scroll container */
		padding-block: 12px 40px;
	}
	/* two identical groups; the track shifts one group width, so the loop is seamless */
	.banner__track {
		display: flex;
		width: max-content;
	}
	.banner__group {
		display: flex;
		gap: 16px;
		padding-right: 16px;
	}
	.banner__group > section {
		flex: 0 0 min(340px, 80vw);
	}
	@media (prefers-reduced-motion: reduce) {
		.banner__strip {
			overflow-x: auto;
			scroll-snap-type: x mandatory;
		}
		.banner__group--clone {
			display: none;
		}
		.banner__group > section {
			scroll-snap-align: center;
		}
	}
	.banner__section {
		/* NOTE TO SELF: polish the style override system bc this is tedious asl */
		--loaf-card-bg: var(--loaf-surface);
		color: var(--loaf-text);
		width: 400px;
			}
	:global(.flavor[data-loaf-flavor='onigashima']) .banner__section {
		--loaf-code-bg: color-mix(in srgb, var(--loaf-surface-secondary) 60%, black);
	}
	.banner__section :global(.banner__card) {
		height: 100%;
		min-width: 25%;
	}
	.banner__section :global(.banner__card .card-content) {
		display: flex;
		flex-direction: column;
		gap: 12px;
		height: 100%;
	}

	.banner__card :global(.card-text > h3) {
		font-size: 19px;
		line-height: 1.15;
		letter-spacing: -0.025em;
		padding: 0;
		font-weight: 750;
	}
	.banner__album h3 {
		font-size: 18px;
		line-height: 1.2;
		margin: 0;
	}
	.banner__card p {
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
	.banner__brand {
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
	.banner__booking .banner__card :global(.card-content) {
		gap: 10px;
	}
	.banner__booking .banner__row {
		flex-wrap: wrap;
		gap: 6px;
	}
	@media (max-width: 1199px) {
		.banner {
			padding: 18px;
		}
		.banner__brand h1 {
			font-size: 96px;
		}
	}
	@media (max-width: 640px) {
		.banner {
			padding: 12px;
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
