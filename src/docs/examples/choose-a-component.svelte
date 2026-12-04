<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import {
		Slider,
		Card,
		Input,
		Field,
		FieldLabel,
		FieldDescription,
		FormField,
		Selector,
		Toggle,
		Switcher,
		Checklist,
		ColorPicker,
		Carousel,
		PricingCards,
		Callout,
		Tags,
		Markdown,
		ChatMessage,
		Codeblock,
		Codegroup,
		Steps,
		URLButton,
		GitHubStars,
		Contact,
		Emoticon,
		Navbar,
		NavTab,
		NavbarLogo,
		SubNav,
		OnThisPage,
		FlavorPicker,
		SmallDialogView,
		PickerDialogView,
		DialogContainer,
		Popover
	} from '$lib';
	import ReadingIcon from './contact-mark.svelte';
	let title = $state('Weekend reading');
	let shelf = $state('weekend');
	let checked = $state(true);
	let density = $state('roomy');
	let done = $state<string[]>([]);
	let color = $state('#566B3A');
	let dialog = $state('');
	let expanded = $state(false);
	let palette = $state('paper');
	const options = [
		{ value: 'weekend', label: 'weekend reading' },
		{ value: 'garden', label: 'garden notes' }
	];
	const flavors = [
		{
			name: 'paper',
			description: 'a light reading room',
			isDark: false,
			cssVariables: { '--loaf-surface': '#FFFDF7' }
		}
	];
	import coverArt from '$lib/assets/flavorartwork/elbaph.jpg';
	import brandImage from '$lib/assets/emotions/strawhat.png';
	const image = coverArt;
	type PreviewGroup = { title: string; id: string; items: [string, string, Snippet][] };
	const groups: PreviewGroup[] = [
		{
			title: 'fields and choices',
			id: 'forms',
			items: [
				['Input', 'input', input],
				['Field', 'field', field],
				['FieldLabel', 'field/#field-label', fieldLabel],
				['FieldDescription', 'field/#field-description', fieldDescription],
				['FormField', 'form-field', formField],
				['Selector', 'selector', selector],
				['Toggle', 'toggle', toggle],
				['Switcher', 'switcher', switcher],
				['Checklist', 'checklist', checklist],
				['ColorPicker', 'color-picker', colorPicker],
				['Slider', 'slider', slider],
				['Carousel', 'carousel', carousel],
				['PricingCards', 'pricing-cards', pricing]
			]
		},
		{
			title: 'content',
			id: 'content',
			items: [
				['Card', 'card', card],
				['Callout', 'callout', callout],
				['Tags', 'tags', tags],
				['Markdown', 'markdown', markdown],
				['ChatMessage', 'chat-message', chat],
				['Codeblock', 'codeblock', codeblock],
				['Codegroup', 'codegroup', codegroup],
				['Steps', 'steps', steps],
				['URLButton', 'url-button', url],
				['GitHubStars', 'github-stars', github],
				['Contact', 'contact', contact],
				['Emoticon', 'emoticon', emoticon]
			]
		},
		{
			title: 'navigation',
			id: 'navigation',
			items: [
				['Navbar', 'navbar', navbar],
				['NavTab', 'navbar/#nav-tab', navTab],
				['NavbarLogo', 'navbar/#navbar-logo', navbarLogo],
				['SubNav', 'sub-nav', subnav],
				['OnThisPage', 'on-this-page', onThisPage]
			]
		},
		{
			title: 'overlays and palettes',
			id: 'overlays',
			items: [
				['SmallDialogView', 'small-dialog-view', smallDialog],
				['PickerDialogView', 'picker-dialog-view', pickerDialog],
				['DialogContainer', 'dialog-container', dialogContainer],
				['Popover', 'popover', popover],
				['FlavorPicker', 'flavor-picker', flavorPicker]
			]
		}
	];
</script>

{#snippet input()}<Field
		><FieldLabel htmlFor="chooser-title">article title</FieldLabel><Input
			id="chooser-title"
			bind:value={title}
		/></Field
	>{/snippet}
{#snippet field()}<Field
		><FieldLabel htmlFor="chooser-field">shelf name</FieldLabel><Input
			id="chooser-field"
			bind:value={title}
			aria-describedby="chooser-help"
		/><FieldDescription id="chooser-help">a short name is easier to find.</FieldDescription></Field
	>{/snippet}
{#snippet fieldLabel()}<FieldLabel htmlFor="chooser-label">list name</FieldLabel><Input
		id="chooser-label"
		bind:value={title}
	/>{/snippet}
{#snippet fieldDescription()}<Input
		aria-label="shelf address"
		aria-describedby="chooser-description"
		placeholder="weekend"
	/><FieldDescription id="chooser-description">use a short address, like weekend.</FieldDescription
	>{/snippet}
{#snippet formField()}<FormField
		id="chooser-form"
		label="collection name"
		hint="give this list a name."
		long={false}
		required={true}
		value={title}><Input id="chooser-form" bind:value={title} /></FormField
	>{/snippet}
{#snippet selector()}<Selector label="save to shelf" {options} bind:selected={shelf} />{/snippet}
{#snippet toggle()}<Toggle
		label="weekly reading reminder"
		{checked}
		onclick={() => { checked = !checked; }}
	/>{/snippet}
{#snippet switcher()}<Switcher aria-label="reading density"
		>{#each ['roomy', 'compact'] as mode (mode)}<button
				type="button"
				class:loaf-active={density === mode}
				aria-pressed={density === mode}
				onclick={() => (density = mode)}>{mode}</button
			>{/each}</Switcher
	>{/snippet}
{#snippet checklist()}<Checklist
		legend="before you share"
		items={[
			{ id: 'titles', label: 'check the titles' },
			{ id: 'links', label: 'open each link' }
		]}
		bind:value={done}
	/>{/snippet}
{#snippet slider()}<Slider
		label="reading minutes"
		min={5}
		max={60}
		step={5}
		value={20}
		showInput
	/>{/snippet}
{#snippet colorPicker()}<Field
		><FieldLabel htmlFor="chooser-color">collection color</FieldLabel><ColorPicker
			id="chooser-color"
			aria-label="collection color"
			bind:value={color}
		/></Field
	>{/snippet}
{#snippet carousel()}<Carousel
		id="chooser-carousel"
		items={[
			{ title: 'garden notes', description: 'ideas for the balcony' },
			{ title: 'weekend reading', description: 'save it for Saturday' }
		]}
	/>{/snippet}
{#snippet pricing()}<PricingCards
		plans={[
			{
				id: 'personal',
				name: 'personal',
				price: 'free',
				features: [{ name: 'your own reading shelves' }]
			}
		]}
	/>{/snippet}
{#snippet card()}<Card title="Weekend reading" variant="bordered"
		><p>one good article for later.</p></Card
	>{/snippet}
{#snippet callout()}<Callout variant="warning" title="keep a local copy"
		><p>export your reading list before clearing browser storage.</p></Callout
	>{/snippet}
{#snippet tags()}<Tags tags={[{ name: 'garden' }, { name: 'saved for later' }]} />{/snippet}
{#snippet markdown()}<Markdown
		source="**garden notes**\n\nstart with herbs that like shade."
	/>{/snippet}
{#snippet chat()}<ChatMessage
		author="wheat"
		text="join the coolest discord server at https://ciabi.dev/egghead"
		timestamp="9:42"
	/>{/snippet}
{#snippet codeblock()}<Codeblock
		code="const shelf = 'weekend';"
		language="javascript"
		title="reading-list.js"
	/>{/snippet}
{#snippet codegroup()}<Codegroup
		entries={[
			{ label: 'npm', code: 'npm install @ciabi/loafkit-ui', language: 'sh' },
			{ label: 'pnpm', code: 'pnpm add @ciabi/loafkit-ui', language: 'sh' }
		]}
	/>{/snippet}
{#snippet stepBody()}<p>save the articles you want to share.</p>{/snippet}
{#snippet steps()}<Steps
		steps={[{ id: 'collect', title: 'collect articles', children: stepBody }]}
	/>{/snippet}
{#snippet url()}<URLButton
		href="https://github.com/ciabi/loafkit"
		displayUrl="github.com/ciabi/loafkit"
		label="Loafkit source"
		imageSrc={brandImage}
	/>{/snippet}
{#snippet github()}<GitHubStars repository="ciabi/loafkit" />{/snippet}
{#snippet contact()}<Contact
		href="https://github.com/ciabi/loafkit/issues"
		Icon={ReadingIcon}
	/>{/snippet}
{#snippet emoticon()}<Emoticon src={image} alt="manga artwork" size="small" />{/snippet}
{#snippet navbar()}<Navbar test position="bottom"
		><NavTab href="/docs/introduction/" label="reading" active /></Navbar
	>{/snippet}
{#snippet navTab()}<Navbar test
		><NavTab href="/docs/getting-started/layout/" label="app layout" layout="horizontal" /></Navbar
	>{/snippet}
{#snippet navbarLogo()}<NavbarLogo src={brandImage} alt="Loafkit" />{/snippet}
{#snippet subnav()}<SubNav
		label="reading room sections"
		currentPath="#1"
		items={[
			{ label: 'saved articles', href: '#1' },
			{ label: 'collections', href: '#2' }
		]}
	/>{/snippet}
{#snippet onThisPage()}<OnThisPage
		headings={[{ id: 'chooser-navigation', text: 'navigation' }]}
		title="in this guide"
	/>{/snippet}
{#snippet flavorPicker()}<FlavorPicker
		pickerOnly
		{flavors}
		selected={palette}
		onSelect={(item) => (palette = item.name)}
		title="collection palette"
		description="a local preview"
	/>{/snippet}
{#snippet smallDialog()}<button type="button" onclick={() => (dialog = 'small')}
		>rename collection</button
	><SmallDialogView
		id="chooser-small"
		open={dialog === 'small'}
		title="Rename collection"
		bodyText="keep the name short enough to find later."
		onClose={() => (dialog = '')}
		buttons={[{ label: 'done', main: true }]}
	/>{/snippet}
{#snippet pickerDialog()}<button type="button" onclick={() => (dialog = 'picker')}
		>choose a collection</button
	><PickerDialogView
		id="chooser-picker"
		open={dialog === 'picker'}
		title="Move article"
		items={[{ label: 'weekend reading' }, { label: 'garden notes' }]}
		onSelect={() => (dialog = '')}
		onClose={() => (dialog = '')}
	/>{/snippet}
{#snippet dialogContainer()}<button type="button" onclick={() => (dialog = 'custom')}
		>review collection</button
	><DialogContainer
		id="chooser-custom"
		open={dialog === 'custom'}
		onClose={() => (dialog = '')}
		aria-labelledby="chooser-dialog-title"
		><section>
			<h2 id="chooser-dialog-title">ready to share?</h2>
			<p>open each link once before sending it.</p>
			<button type="button" onclick={() => (dialog = '')}>back to reading</button>
		</section></DialogContainer
	>{/snippet}
{#snippet popover()}<button
		type="button"
		aria-expanded={expanded}
		aria-controls="chooser-popover-popover"
		onclick={() => { expanded = !expanded; }}>reading filters</button
	><Popover
		id="chooser-popover"
		{expanded}
		title="show articles"
		onDismiss={() => (expanded = false)}
		><Toggle label="unread only" {checked} onclick={() => { checked = !checked; }} /></Popover
	>{/snippet}

<nav class="chooser__categories" aria-label="component categories">
	<a class="loaf-button" href="#chooser-app-structure">app structure</a>
	<a class="loaf-button" href="#chooser-forms">fields and choices</a>
	<a class="loaf-button" href="#chooser-content">content</a>
	<a class="loaf-button" href="#chooser-navigation">navigation</a>
	<a class="loaf-button" href="#chooser-overlays">overlays and palettes</a>
</nav>
<h2 id="chooser-app-structure">app structure</h2>
<p>
	these previews have their own document. Basket and Loaf use the existing host shell; page headings
	stay inside their card.
</p>

{#snippet componentCard(name: string, slug: string, preview: Snippet | undefined = undefined)}
	{@const href = `docs/components/${slug.includes('#') ? slug : slug + '/'}` as const}
	<Card variant="bordered">
		<div class="chooser__card">
			<h3>{name}</h3>
			{#if preview}
				<div class="chooser__preview">{@render preview()}</div>
			{:else}
				<iframe
					title={`${name} component preview`}
					src={`/docs/component-preview/?component=${name}`}
				></iframe>
			{/if}
		</div>
		<a class="loaf-button doclink" href={resolve(href)}>use {name}</a>
	</Card>
{/snippet}

<div class="chooser__grid">
	{#each [['Basket', 'basket'], ['Loaf', 'loaf'], ['PageContainer', 'page-container'], ['Profile', 'profile']] as [name, slug] (slug)}
		{@render componentCard(name, slug)}
	{/each}
</div>

{#each groups as group (group.id)}
	<h2 id={`chooser-${group.id}`}>{group.title}</h2>
	<div class="chooser__grid">
		{#each group.items as [name, slug, preview] (slug)}
			{@render componentCard(name, slug, preview)}
		{/each}
	</div>
{/each}

<style>
	.doclink {
		margin-top: 0.5rem;
	}

	.chooser__categories {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.chooser__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: 1rem;
	}
	.chooser__grid > :global(*) {
		min-width: 0;
	}
	.chooser__card {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		height: 100%;
		min-width: 0;
	}
	.chooser__preview {
		min-width: 0;
		min-height: 9rem;
		flex: 1;
	}
	.chooser__preview > :global(*) {
		max-width: 100%;
	}
	.chooser__card h3 {
		margin: 0;
	}
	
	.chooser__card iframe {
		width: 100%;
		height: 20rem;
		  pointer-events: none;

		border: 0;
		border-radius: var(--loaf-radius-sm);
	}
</style>
