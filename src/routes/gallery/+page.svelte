<script lang="ts">
	import { resolve } from '$app/paths';
	import DocsSearch from '../../docs/presentation/docs-search.svelte';
	import ApiReference from '../../docs/presentation/api-reference.svelte';
	import CompositionTree from '../../docs/presentation/composition-tree.svelte';
	import { onMount } from 'svelte';
	import { reveal } from '$lib/site/reveal';
	import { get } from 'svelte/store';
	import ChevronLeft from '$components/icons/arrow-left.svelte';
	import FormField from '$components/misc/FormField.svelte';
	import DialogContainer from '$components/dialog/DialogContainer.svelte';
	import skypieaArt from '$lib/assets/flavorartwork/skypiea.gif';
	let containerVisible = $state(false);
	let closeContainer = $state<() => void>(() => {});
	let galleryScrollElement = $state<HTMLElement | null>(null);
	let galleryContent = $state<HTMLDivElement>();
	let tocOpen = $state(false);
	function readingViewport() {
		const bounds = galleryScrollElement?.getBoundingClientRect();
		let top = Math.max(0, bounds?.top ?? 0);
		const bottom = Math.min(window.innerHeight, bounds?.bottom ?? window.innerHeight);
		const bar = document.querySelector<HTMLElement>('.gallery-jump');
		if (bar && getComputedStyle(bar).position === 'sticky') {
			const rect = bar.getBoundingClientRect();
			if (rect.top <= top + 1) top = Math.max(top, rect.bottom);
		}
		return { top, bottom };
	}
	onMount(() => {
		galleryScrollElement = document.querySelector<HTMLElement>('.gallery-page');
	});

	const galleryHeadings = [
		{
			id: 'buttons',
			text: 'Buttons and links'
		},
		{
			id: 'links',
			text: 'URLButton, Contact + GitHubStars',
			depth: 3
		},
		{
			id: 'inputs',
			text: 'Inputs and choices'
		},
		{
			id: 'input',
			text: 'Input and Field',
			depth: 3
		},
		{
			id: 'markdown-input',
			text: 'Input + live Markdown',
			depth: 3
		},
		{
			id: 'switcher',
			text: 'Switcher',
			depth: 3
		},
		{
			id: 'selector',
			text: 'Selector',
			depth: 3
		},
		{
			id: 'toggle',
			text: 'Toggle',
			depth: 3
		},
		{
			id: 'ranges',
			text: 'Sliders and colors'
		},
		{
			id: 'slider',
			text: 'Slider',
			depth: 3
		},
		{
			id: 'color-picker',
			text: 'ColorPicker',
			depth: 3
		},
		{
			id: 'checklist-and-steps',
			text: 'Checklists and steps'
		},
		{
			id: 'steps',
			text: 'Steps',
			depth: 3
		},
		{
			id: 'checklist',
			text: 'Checklist',
			depth: 3
		},
		{
			id: 'love-note',
			text: 'LoveNote',
			depth: 3
		},
		{
			id: 'cards',
			text: 'Cards and surfaces'
		},
		{
			id: 'pricing',
			text: 'PricingCards'
		},
		{
			id: 'section-navigation',
			text: 'Callout'
		},
		{
			id: 'dialogs',
			text: 'Dialogs and Popover'
		},
		{
			id: 'toast', text: 'createToast', depth: 3
		},
		{
			id: 'dialog-views',
			text: 'SmallDialogView and PickerDialogView',
			depth: 3
		},
		{
			id: 'popover',
			text: 'Popover',
			depth: 3
		},
		{
			id: 'content',
			text: 'Content and code'
		},
		{
			id: 'tags',
			text: 'Tags',
			depth: 3
		},
		{
			id: 'emoticon',
			text: 'Emoticon and Profile',
			depth: 3
		},
		{ id: 'displayed-chat-message', text: 'ChatMessage', depth: 3 },
		{
			id: 'markdown',
			text: 'Markdown',
			depth: 3
		},
		{
			id: 'codegroup',
			text: 'Codegroup',
			depth: 3
		},
		{
			id: 'codeblock',
			text: 'Codeblock',
			depth: 3
		},
		{
			id: 'navigation',
			text: 'Navigation and flavors'
		},
		{
			id: 'navbar',
			text: 'Navbar, NavbarLogo and NavTab',
			depth: 3
		},
		{
			id: 'on-this-page',
			text: 'OnThisPage',
			depth: 3
		},
		{
			id: 'subnav',
			text: 'SubNav',
			depth: 3
		},
		{
			id: 'carousel',
			text: 'Carousel',
			depth: 3
		},
		{
			id: 'gallery-flavor-picker',
			text: 'FlavorPicker',
			depth: 3
		},
		{
			id: 'tracker-composition',
			text: 'Tracker composition'
		},
		{
			id: 'workflows',
			text: 'Composed workflows'
		},
		{ id: 'docs-reference-gallery', text: 'Docs reference and composition' }
	];
	import Checklist from '$components/inputs-and-buttons/Checklist.svelte';
	import Steps from '$components/misc/Steps.svelte';
	import LoveNote from '$components/misc/LoveNote.svelte';
	let loveNoteSticky = $state(false);
	import GitHubStars from '$components/nav/GithubStars.svelte';
	import OnThisPage from '$components/nav/OnThisPage.svelte';
	let galleryScroller = $state<HTMLElement>();
	let packed = $state(['water']);
	let packingStep = $state('pack');
	let tripName = $state('Weekend walk');
	let sliderValue = $state(50);
	let galleryColor = $state('#7654CD');
	let gallerySignupComplete = $state(false);
	let gallerySignupEmail = $state('');
	let gallerySignupTerms = $state<string[]>([]);
	let inlineFlavorSelection = $state('');
	import AnimeManga from '$lib/site/animemanga.svelte';
	import EventForm from '$lib/site/plan-an-event.svelte';
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import GalleryIcon from '@iconify-svelte/hugeicons/grid-view';
	import { page } from '$app/state';
	import GridIcon from '$components/icons/grid.svelte';
	import Link from '$components/misc/Link.svelte';
	import LinkIcon from '$components/icons/link.svelte';
	import PlayIcon from '$components/icons/play.svelte';
	import SearchIcon from '$components/icons/search.svelte';

	import Carousel from '$components/inputs-and-buttons/Carousel.svelte';
	import FlavorPicker from '$components/nav/FlavorPicker.svelte';
	import SiteFlavorIcon from '$lib/site/SiteFlavorIcon.svelte';
	import Input from '$components/inputs-and-buttons/Input.svelte';
	import PricingCards from '$components/inputs-and-buttons/PricingCards.svelte';
	import Selector from '$components/inputs-and-buttons/Selector.svelte';
	import Switcher from '$components/inputs-and-buttons/Switcher.svelte';
	import Toggle from '$components/inputs-and-buttons/Toggle.svelte';
	import URLButton from '$components/inputs-and-buttons/URLButton.svelte';
	import Card from '$components/misc/Card.svelte';
	import Callout from '$components/misc/callout.svelte';
	import SubNav from '$components/nav/SubNav.svelte';
	import Codeblock from '$components/misc/Codeblock.svelte';
	import Codegroup from '$components/misc/Codegroup.svelte';
	import ExampleView from '$lib/site/example-view.svelte';
	import { examplePages } from '$lib/site/example-pages';
	import { inactiveExamplePages } from '$lib/site/inactive-source/example-pages';
	import InactiveExampleView from '$lib/site/inactive-source/example-view.svelte';
	let regressionExample = $state('music');
	import Contact from '$components/misc/Contact.svelte';
	import Emoticon from '$components/misc/Emoticon.svelte';
	import Field from '$components/misc/field.svelte';
	import FieldLabel from '$components/misc/field-label.svelte';
	import FieldDescription from '$components/misc/field-description.svelte';
	import ChatMessage from '$components/misc/ChatMessage.svelte';
	import TeamChat from '$lib/site/inactive-source/team-chat.svelte';
	import Markdown from '$components/misc/Markdown.svelte';
	import PageContainer from '$components/misc/PageContainer.svelte';
	import Popover from '$components/misc/Popover.svelte';
	import Profile from '$components/misc/Profile.svelte';
	import Tags from '$components/misc/Tags.svelte';
	import Navbar from '$components/nav/Navbar.svelte';
	import NavbarLogo from '$components/nav/NavbarLogo.svelte';
	import NavTab from '$components/nav/NavTab.svelte';
	import { createDialog } from '$lib/state/dialogs';
	import { createToast, toaster, type ToastPosition, type ToastEntry } from '$lib/state/toasts';
	import PinIcon from '@iconify-svelte/hugeicons/pin';
	import PinOffIcon from '@iconify-svelte/hugeicons/pin-off';
	const toastSettings = toaster.settings;
	let toastSpacing = $state(String(get(toastSettings).spacing ?? 8));
	function editToastSpacing(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		toastSpacing = input.value;
		if (input.value !== '' && input.validity.valid) {
			toaster.configure({ spacing: input.valueAsNumber });
		}
	}
	function saveToastNote() {
		void createToast.promise(() => new Promise<string>((resolve) => setTimeout(() => resolve('garden-notes'), 10000)), {
			loading: 'saving your note…', success: (name) => `${name} is saved.`, error: 'could not save the note.'
		}, { id: 'gallery-save', error: { duration: Infinity } });
	}
	import SmallDialogView from '$components/dialog/SmallDialog.svelte';
	import PickerDialogView from '$components/dialog/PickerDialog.svelte';
	import { flavorDefinitions } from '$lib/state/flavor-registry';
	import { flavor } from '$lib/state/flavors';
	import { emotionDefinitions, registerEmotion } from '$lib/state/emotion-registry';
	import Slider from '$components/inputs-and-buttons/Slider.svelte';
	import ColorPicker from '$components/inputs-and-buttons/ColorPicker.svelte';
	type CardVariant = 'flat' | 'bordered' | 'elevated' | 'ghost';

	const cardVariants: Array<{ variant: CardVariant; description: string }> = [
		{ variant: 'flat', description: 'filled surface. no border or shadow.' },
		{ variant: 'bordered', description: 'flat surface with a stronger border.' },
		{ variant: 'elevated', description: 'a thin border and shadow make it pop a bit.' },
		{
			variant: 'ghost',
			description:
				'transparent surface with a quiet, visible dashed outline. Compare on light and dark flavors.'
		}
	];

	const responsiveNavbarPositions = [
		'left-top',
		'left-bottom',
		'right-top',
		'right-bottom'
	] as const;

	const flavorItems = $derived(
		$flavorDefinitions.map((definition) => ({
			title: definition.name,
			description: definition.description,
			imageSrc: definition.iconSrc
		}))
	);

	let textInput = $state('');
	let fieldSubmitted = $state(false);
	let textInputInvalid = $derived(fieldSubmitted && !textInput.trim());
	let longInput = $state('');
	let activeSegment = $state(-1);
	let fullActiveSegment = $state(0);
	let selectedOption = $state('');
	let toggleEnabled = $state(false);
	let selectorInvalid = $derived(fieldSubmitted && !selectedOption);
	let toggleInvalid = $derived(fieldSubmitted && !toggleEnabled);
	let switcherInvalid = $derived(fieldSubmitted && activeSegment === -1);
	let lockedToggle = $state(false);
	let popoverVisible = $state(false);
	let composedDialogVisible = $state(false);
	let customPickerVisible = $state(false);
	let dialogInput = $state('');
	let galleryEmotionAdded = $state(false);
	let cardClicks = $state(0);
	let pricingActionMessage = $state('Choose an option to preview a consumer action.');
	let episodePlaying = $state(false);
	let selectedPickerItem = $state('None');
	let galleryNavbarVisible = $state(true);
	$effect(() => {
		if (typeof window !== 'undefined') {
			window.dispatchEvent(
				new CustomEvent('loaf-gallery-navbar-toggle', { detail: galleryNavbarVisible })
			);
		}
	});
	const markdownExample =
		'## markdown example\nthis component renders **formatted text**, links, and lists.\n- one\n- two\n- three\n\nspacing stays consistent after a list, too.';
	let alternateCode = $state(false);
	let downloadComplete = $state(false);
	const codeExample =
		'<script>\n\tconst project = { name: "A <cozy> room", note: \'Read & save\' };\n</' +
		'script>\n\n<Card title={project.name} variant="elevated">\n\t{project.note}\n</Card>';

	const openSmallDialog = () => {
		createDialog({
			id: 'component-gallery-small-dialog',
			type: 'small',
			title: 'small dialog',
			bodySubText: 'a small muted note below the message.',
			bodyText: 'dialogs can have a title, body text, an emoticon, and one or more actions.',
			emoticon: 'happy',
			buttons: [{ label: 'continue', main: true, action: () => {} }]
		});
	};

	let dialogThemeTarget: HTMLDivElement;
	const openThemedDialog = () => {
		createDialog({
			id: 'component-gallery-themed-dialog',
			type: 'small',
			title: 'local flavor',
			bodyText: 'this dialog inherits the accent from its host.',
			buttons: [{ label: 'done', main: true }]
		}, { target: dialogThemeTarget });
	};

	const openPickerDialog = () => {
		createDialog({
			id: 'component-gallery-picker-dialog',
			type: 'picker',
			title: 'pick a mood',
			description: 'this copy and the media icon come from the app.',
			iconSrc: '/favicon/favicon.svg',
			items: $emotionDefinitions
				.filter((definition) => !!definition.src)
				.slice(0, 4)
				.map((definition, index) => ({
					type: 'photo',
					imageSrc: definition.src,
					label: definition.name,
					Icon: index === 0 ? SearchIcon : undefined
				})),
			buttons: [{ label: 'done', main: true, action: () => {} }],
			onSelect: (item) => {
				selectedPickerItem = item.label ?? item.imageSrc ?? 'unnamed item';
			}
		});
	};

	const openCustomAssetsDialog = () => {
		createDialog({
			id: 'component-gallery-custom-assets-dialog',
			type: 'small',
			title: 'your own artwork',
			bodyText: 'pass image paths or Svelte components for dialog visuals.',
			iconSrc: '/favicon/favicon.svg',
			illustrationSrc: skypieaArt,
			buttons: [{ label: 'got it', main: true }]
		});
	};

	const addGalleryEmotion = () => {
		registerEmotion({ name: 'gallery search', Component: SearchIcon });
		galleryEmotionAdded = true;
	};
</script>

<svelte:head>
	<title>component gallery | loafkit ui</title>
	<meta
		name="description"
		content="Try the Loafkit UI components, flavors, dialogs, and responsive navigation."
	/>
	<meta property="og:title" content="Component gallery | Loafkit UI" />
	<meta
		property="og:description"
		content="Try every component in the interactive Loafkit UI gallery."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content={page.url.origin + '/gallery/'} />
	<meta property="og:image" content={page.url.origin + '/favicon/favicon-96x96.png'} />
	<meta name="twitter:card" content="summary" />
	<link rel="canonical" href={page.url.origin + '/gallery/'} />
</svelte:head>

{#snippet contents()}
	<OnThisPage
		class="gallery-page-toc"
		title="Component gallery"
		headings={galleryHeadings}
		scrollContainer={galleryScrollElement}
		content={galleryContent}
		viewport={readingViewport}
		onNavigate={() => (tocOpen = false)}
	/>
{/snippet}

<div class="gallery-page loaf-paragraph-text">
	<PageContainer pageId="component-gallery" maxWidth="84rem">
		<header class="hero loaf-paragraph-text">
			<div>
				<h1>loafkit ui component gallery</h1>
				<p>the web in a cozy bread basket</p>
			</div>
			<Tags tags={[{ name: 'svelte 5' }, { name: 'responsive' }, { name: 'interactive' }]} />
		</header>
		<div class="gallery-layout">
			
			<div class="gallery-examples" bind:this={galleryContent}>
				<section use:reveal class="gallery-section">
					<div class="section-heading loaf-paragraph-text">
						<h2 id="buttons">buttons and links</h2>
					</div>
					<div class="component-row">
						<button>default</button>
						<button class="loaf-primary">primary</button>
						<button class="loaf-success">success</button>
						<button class="loaf-warning">warning</button>
						<button class="loaf-warning" style="--loaf-text-on-warning: var(--loaf-text)">warning · text override</button>
						<button class="loaf-danger">danger</button>
					
					
						<button class="loaf-primary" style="--loaf-accent: #fff">local white accent · automatic text</button>
						<button class="loaf-primary" style="--loaf-accent: #fff; --loaf-text-on-accent: rebeccapurple">white accent · explicit override</button>
						<button class="loaf-elevated">elevated</button>
						<button disabled>disabled</button>
					</div>
					<div class="effect-samples">
						<div class="effect-samples__item effect-samples__item--border">border only</div>
						<div class="effect-samples__item effect-samples__item--shadow">shadow only</div>
						<div class="effect-samples__item effect-samples__item--both">border and shadow</div>
					</div>
					<h3 id="links">URLButton, Contact and GitHubStars</h3>
					<GitHubStars repository="ciabi/loafkit" />
					<div class="component-row">
						<URLButton
							href="https://github.com/ciabi/loafkit"
							displayUrl="github.com/ciabi/loafkit"
							label="loafkit source · automatic image"
						/>
						<URLButton
							href="https://github.com/ciabi/loafkit"
							displayUrl="github.com/ciabi/loafkit"
							label="loafkit ui"
							imageSrc="/favicon/favicon-96x96.png"
						/>
						<Contact Icon={LinkIcon} href="https://github.com/ciabi/loafkit" />
					</div>
					<p class="loaf-subtext inline-link-example">
						explore <Link href="https://github.com/ciabi/loafkit">the loafkit ui repository</Link
						>, or <Link href="#contrast-recovery" title="view the local contrast examples">check local contrast</Link>.
					</p>
				</section>

				<section use:reveal class="gallery-section" id="contrast-recovery">
					<div class="section-heading loaf-paragraph-text">
						<h2>contrast in this palette</h2>
						<p>selected controls use white on blue and black on yellow. explicit text colors still win.</p>
					</div>
					<div class="component-row">
						{#each [{ name: 'blue', color: '#2277d3' }, { name: 'yellow', color: '#ffd166' }] as sample (sample.name)}
							<div class="stack" data-contrast-sample={sample.name} style={`--loaf-accent: ${sample.color}; --loaf-text-on-accent: initial;`}>
								<h3>{sample.name}</h3>
								<Tags tags={[{ name: 'automatic', color: sample.color }, { name: 'explicit red', color: sample.color, textColor: '#b91c1c' }]} />
								<Codegroup entries={[{ label: 'selected code tab', code: 'const example = true;', language: 'typescript' }]} />
								<Checklist legend="selected checklist item" items={[{ id: 'contrast', label: 'selected' }]} value={['contrast']} />
								<SubNav label={`${sample.name} contrast navigation`} items={[{ label: 'current page', href: '/gallery/' }]} currentPath="/gallery/" />
								<Switcher aria-label={`${sample.name} selected segment`}>
									<button type="button" class="loaf-active">selected</button>
								</Switcher>
							</div>
						{/each}
					</div>
				</section>

				<section use:reveal class="gallery-section">
					<div class="section-heading loaf-paragraph-text">
						<h2 id="inputs">inputs and controls</h2>
						<p>text entry, segmented controls, and toggle states.</p>
					</div>
					<div class="stack">
						<p class="loaf-subtext">
							selectors: open → arrows/home/end → enter/space to select; escape cancels, tab or
							outside press dismisses. selection returns focus to the trigger.
						</p>
						<h3 id="input">Input and Field · icon, required and validation</h3>
						<Field>
							<FieldLabel htmlFor="gallery-text-input">text input</FieldLabel>
							<Input
								id="gallery-text-input"
								name="gallery-search"
								autocomplete="off"
								required
								aria-describedby={textInputInvalid
									? 'gallery-text-input-description gallery-text-input-error'
									: 'gallery-text-input-description'}
								aria-invalid={textInputInvalid}
								style="max-width: 28rem"
								placeholder="type something"
								Icon={SearchIcon}
								bind:value={textInput}
							/>
							<FieldDescription id="gallery-text-input-description">
								{textInput
									? `current value: ${textInput}`
									: 'enter a value to see the description update.'}
							</FieldDescription>
							{#if textInputInvalid}
								<p class="field__error" id="gallery-text-input-error" role="alert">
									this field is required.
								</p>
							{/if}
							<button type="button" onclick={() => (fieldSubmitted = true)}
								>validate controls</button
							>
						</Field>
						<h3>signup · required terms acceptance</h3>
						{#if gallerySignupComplete}
							<p role="status">signup preview complete — no account was created and no email was sent.</p>
						{:else}
							<form class="gallery-signup" onsubmit={(event) => { event.preventDefault(); gallerySignupComplete = true; }}>
								<Field>
									<FieldLabel htmlFor="gallery-signup-email">email address</FieldLabel>
									<Input id="gallery-signup-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" bind:value={gallerySignupEmail} required />
								</Field>
								<Field>
									<FieldLabel>account agreement</FieldLabel>
									<Checklist name="gallery-terms" legend="required to continue" items={[{ id: 'accepted', label: 'i agree to the terms and privacy policy', required: true }]} bind:value={gallerySignupTerms} />
									<p class="loaf-subtext"><a href="#gallery-terms-of-service">terms of service</a> · <a href="#gallery-privacy-policy">privacy policy</a> (demo links)</p>
								</Field>
								<button class="loaf-button loaf-primary" type="submit">join the list</button>
							</form>
						{/if}

						<div style="display: flex; gap: 0.75rem; align-items: center; max-width: 28rem">
							<Input
								aria-label="flexible gallery input"
								placeholder="shrinks beside an action"
							/><button>action</button>
						</div>
						<h3 id="markdown-input">Input · long form with live Markdown</h3>
						<Input
							aria-label="live markdown source"
							placeholder="enter markdown here"
							multiline
							rows={6}
							cols={32}
							bind:value={longInput}
						/>
						<p>live markdown preview — edit the text above.</p>
						<Markdown source={longInput} />
						<Input aria-label="disabled text input" placeholder="disabled input" disabled />
						<h3 id="switcher">Switcher · compact, full width and validation</h3>
						<Field>
							<FieldLabel id="gallery-switcher-label">reading mode</FieldLabel>
							<Switcher
								id="gallery-switcher"
								aria-labelledby="gallery-switcher-label"
								aria-describedby={switcherInvalid
									? 'gallery-switcher-description gallery-switcher-error'
									: 'gallery-switcher-description'}
								invalid={switcherInvalid}
							>
								<button
									class:loaf-active={activeSegment === 0}
									aria-pressed={activeSegment === 0}
									onclick={() => (activeSegment = 0)}>compact</button
								>
								<button
									class:loaf-active={activeSegment === 1}
									aria-pressed={activeSegment === 1}
									onclick={() => (activeSegment = 1)}>comfortable</button
								>
								<button
									class:loaf-active={activeSegment === 2}
									aria-pressed={activeSegment === 2}
									onclick={() => (activeSegment = 2)}>spacious</button
								>
							</Switcher>
							<FieldDescription id="gallery-switcher-description">
								choose the layout for your reading list.
							</FieldDescription>
							{#if switcherInvalid}
								<p class="field__error" id="gallery-switcher-error" role="alert">
									choose a reading mode.
								</p>
							{/if}
						</Field>

						<Switcher fullWidth description="full-width segmented control">
							<button class:loaf-active={fullActiveSegment === 0} onclick={() => (fullActiveSegment = 0)}
								>alpha</button
							>
							<button class:loaf-active={fullActiveSegment === 1} onclick={() => (fullActiveSegment = 1)}
								>beta</button
							>
							<button class:loaf-active={fullActiveSegment === 2} onclick={() => (fullActiveSegment = 2)}
								>gamma</button
							>
						</Switcher>

						<h3 id="selector">Selector · full, compact and clipped menus</h3>
						<Field>
							<FieldLabel htmlFor="gallery-selector">preferred option</FieldLabel>

							<Selector
								id="gallery-selector"
								aria-describedby={selectorInvalid
									? 'gallery-selector-description gallery-selector-error'
									: 'gallery-selector-description'}
								invalid={selectorInvalid}
								options={[
									{ value: 'first', label: 'first option' },
									{ value: 'second', label: 'second option' },
									{ value: 'third', label: 'third option' }
								]}
								bind:selected={selectedOption}
							/>
							<FieldDescription id="gallery-selector-description">
								choose an option before continuing.
							</FieldDescription>
							{#if selectorInvalid}
								<p class="field__error" id="gallery-selector-error" role="alert">
									choose an option.
								</p>
							{/if}
						</Field>
						<Selector
							label="compact selector"
							fullWidth={false}
							options={[
								{ value: 'first', label: 'first option' },
								{ value: 'second', label: 'second option' },
								{ value: 'third', label: 'third option' }
							]}
							bind:selected={selectedOption}
						/>
						<div class="gallery-settings-layout">
							<Selector
								label="reply style"
								fullWidth
								options={[
									{ value: 'concise', label: 'concise' },
									{ value: 'detailed', label: 'detailed' },
									{ value: 'step-by-step', label: 'step by step' },
									{ value: 'with-examples', label: 'with examples' },
									{ value: 'technical', label: 'technical' },
									{ value: 'plain-language', label: 'plain language' },
									{ value: 'creative', label: 'creative' },
									{ value: 'formal', label: 'formal' },
									{ value: 'conversational', label: 'conversational' },
									{ value: 'concise-summary', label: 'concise summary' },
									{ value: 'deep-dive', label: 'deep dive' }
								]}
								bind:selected={selectedOption}
							/>
							<Toggle
								label="include a code example"
								checked={toggleEnabled}
								fullWidth
								onclick={() => { toggleEnabled = !toggleEnabled; }}
							/>
						</div>
						
					
						<h3 id="toggle">Toggle · bare, labeled, locked and full width</h3>
						<div class="component-row">
							<Field>
								<FieldLabel htmlFor="gallery-toggle">enable backups</FieldLabel>
								<Toggle
									id="gallery-toggle"
									checked={toggleEnabled}
									aria-describedby={toggleInvalid
										? 'gallery-toggle-description gallery-toggle-error'
										: 'gallery-toggle-description'}
									aria-invalid={toggleInvalid}
									onclick={() => {
										toggleEnabled = !toggleEnabled;
									}}
								/>
								<FieldDescription id="gallery-toggle-description">
									turn on backups to use the locked toggle.
								</FieldDescription>
								{#if toggleInvalid}
									<p class="field__error" id="gallery-toggle-error" role="alert">
										backups must be enabled.
									</p>
								{/if}
							</Field>
							<Toggle
								label="labeled toggle"
								checked={toggleEnabled}
								onclick={() => {
									toggleEnabled = !toggleEnabled;
								}}
							/>
							<Toggle
								label="disabled toggle"
								checked={lockedToggle}
								disabled
								onclick={() => {
									lockedToggle = !lockedToggle;
								}}
							/>
						</div>
						<Toggle
							label="full-width toggle"
							checked={toggleEnabled}
							fullWidth
							onclick={() => {
								toggleEnabled = !toggleEnabled;
							}}
						/>
					</div>
				</section>

				<section use:reveal class="gallery-section">
					<h2 id="ranges">sliders and colors</h2>
					<h3 id="slider">Slider · bulky ticks, default ticks and continuous</h3>
					<p id="gallery-slider-help">
						check both ends at 0% and 100%, including thumb hover and press, without horizontal
						scrolling. touch screens get a 44px thumb grab target; it follows your finger while dragging, then snaps to the nearest tick on release. the volume field stays in sync while you drag or type.
					</p>

					<output for="gallery-slider">Volume: {Math.round(sliderValue)}%</output>
					<Slider
						id="gallery-slider"
						label="Volume"
						showInput
						aria-describedby="gallery-slider-help"
						bind:value={sliderValue}
						min={0}
						max={100}
						step={25}
						variant="bulky"
						ticks={[
							{ value: 0, label: 'minimum' },
							{ value: 25 },
							{ value: 50, label: 'halfway' },
							{ value: 75 },
							{ value: 100, label: 'maximum' }
						]}
					/>
					<Slider
						id="gallery-slider-2"
						aria-label="volume with ticks"
						aria-describedby="gallery-slider-help"
						min={0}
						max={100}
						step={25}
						ticks={[
							{ value: 0, label: 'minimum' },
							{ value: 25 },
							{ value: 50, label: 'halfway' },
							{ value: 75 },
							{ value: 100, label: 'maximum' }
						]}
					/>
					<Slider
						id="gallery-slider-3"
						aria-label="volume continuous"
						aria-describedby="gallery-slider-help"
						min={0}
						max={100}
					/>
					<Slider
						id="gallery-slider-labeled"
						label="Brightness"
						showInput
						min={0}
						max={100}
						step={5}
						bind:value={sliderValue}
					/>
					<Slider
						id="gallery-slider-labeled-bulky"
						label="Brightness · bulky"
						showInput
						variant="bulky"
						min={0}
						max={100}
						step={5}
						bind:value={sliderValue}
					/>
					<h3 id="color-picker">
						ColorPicker · visual, hex, hsb / hsv, hsl, rgb, cmyk, lab and disabled
					</h3>
					<Field>
						<FieldLabel htmlFor="gallery-color">project accent</FieldLabel>
						
						<ColorPicker
							id="gallery-color"
							aria-label="project accent"
							aria-describedby="gallery-color-help"
							bind:value={galleryColor}
							required
							name="projectAccent"
						/>
						<FieldDescription id="gallery-color-help">
							open the picker to edit the accent. press Escape to close it and return focus here.
						</FieldDescription>
					</Field>
					<p role="status">current accent: <code>{galleryColor}</code></p>
					<p>
						<a href={resolve('try-it-out/?example=tasks')}>try a saved palette on the event form</a>: edit a
						color, switch workflows, then reload to check your draft.
					</p>
					<ColorPicker
						id="gallery-color-disabled"
						aria-label="unavailable accent"
						value="#A84C32"
						disabled
					/>
				</section>

				<section use:reveal class="gallery-section">
					<h2 id="checklist-and-steps">checklists and steps</h2>
					<p>
						one walk plan compares all three steps variants with shared input, selector and
						checklist state.
					</p>
					<h3 id="steps">Steps · focused, list and horizontal</h3>
					{#snippet packingDetail()}<Card
							title="water bottle"
							description="Refill before leaving."
							variant="elevated"
						></Card>{/snippet}
					{#snippet planTrip()}<Input
							placeholder="trip name"
							aria-label="trip name"
							bind:value={tripName}
						/>
						<p>your trip name stays here when you change steps.</p>{/snippet}
					{#snippet packTrip()}
						<Checklist
							legend="Pack for the walk"
							name="packing"
							bind:value={packed}
							summary
							items={[
								{ id: 'water', label: 'water bottle', content: packingDetail },
								{
									id: 'snack',
									label: 'something to eat',
									description: 'a small snack for the way back'
								},
								{
									id: 'map',
									label: 'offline map',
									disabled: true,
									description: 'download available when connected'
								}
							]}
						/>
					{/snippet}
					{#snippet readyTrip()}<p>
							{tripName}: {packed.length} things packed. Check the forecast before leaving.
						</p>{/snippet}
					<label for="packing-step">current step</label>
					<Selector
						id="packing-step"
						bind:selected={packingStep}
						options={[
							{ value: 'plan', label: 'plan' },
							{ value: 'pack', label: 'pack' },
							{ value: 'ready', label: 'ready' }
						]}
					/>
					{#each ['focused', 'list', 'horizontal'] as variant (variant)}
						<h3>{variant}</h3>
						<Steps
							steps={[
								{ id: 'plan', title: 'Plan the walk', children: planTrip },
								{ id: 'pack', title: 'Pack a few things', children: packTrip },
								{ id: 'ready', title: 'Ready to go', children: readyTrip }
							]}
							currentStep={packingStep}
							variant={variant as 'focused' | 'list' | 'horizontal'}
							showStepButtons={variant === 'focused'}
							aria-label={`${variant} walk preparation`}
						/>
					{/each}
					<h3 id="checklist">Checklist · independent instance</h3>
					<Checklist
						legend="A separate checklist"
						items={[{ id: 'water', label: 'refill the bottle' }]}
					/>
					<h3 id="love-note">LoveNote · fixed or inline</h3>
					<p>
						<code>sticky</code> defaults to true. turn it off to keep the note in normal flow.
						a fixed note only reserves navbar clearance when navigation is at the bottom.
					</p>
					<p>
						<label>
							<Toggle bind:checked={loveNoteSticky} />
							keep the note fixed to the viewport
						</label>
					</p>
					<LoveNote sticky={loveNoteSticky} />
				</section>
				<hr class="loaf-lg" style="opacity: 0;" />
				<section use:reveal class="gallery-section">
					<div class="section-heading loaf-paragraph-text">
						<h2 id="cards">Card examples</h2>
						<p>variants, interactions, and custom slotted content.</p>
						<p>this section reveals once as it enters view. reduced motion skips the entrance.</p>
					</div>

					<div class="card-grid">
						{#each [{ name: 'rain', surface: '#ffffff', text: '#282828' }, { name: 'catppuccin mocha blue', surface: '#1e1e2e', text: '#cdd6f4' }] as sample (sample.name)}
							<div
								style={`padding: 1rem; border-radius: var(--loaf-radius-lg); background: ${sample.surface}; --loaf-text: ${sample.text}`}
							>
								<Card variant="ghost"
									><strong>{sample.name}: Ghost Card</strong>
									<p>weekend reading list.</p></Card
								>
							</div>
						{/each}
					</div>
					<div class="card-grid">
						{#each cardVariants as card (card.variant)}
							<Card
								variant={card.variant}
								title={`${card.variant[0].toUpperCase()}${card.variant.slice(1)} card`}
								description={card.description}
								subtitle="click me"
								onclick={() => (cardClicks += 1)}
								bannerSrc="/"
							>
								<span class="loaf-subtext">clicked {cardClicks} times</span>
							</Card>
						{/each}
					</div>
					<div class="section-heading loaf-paragraph-text">
						<h3>flavor settings table</h3>
					</div>
					<table>
						<caption>example registered flavors</caption>
						<thead>
							<tr
								><th scope="col">flavor</th><th scope="col">mode</th><th scope="col">accent</th></tr
							>
						</thead>
						<tbody>
							<tr><td>rain</td><td>light</td><td>blue</td></tr>
							<tr><td>catppuccin mocha blue</td><td>dark</td><td>blue</td></tr>
							<tr><td>desert oasis</td><td>light</td><td>green</td></tr>
						</tbody>
					</table>

					<Card
						title="styled card"
						description="A small project workspace."
						style="--loaf-card-background: var(--loaf-surface-secondary); max-width: 18rem"
					/>
					<Card variant="elevated" style="background: transparent; max-width: 28rem">
						<p>weekend plans</p>
						<Card variant="elevated"
							><p>choose your next read.</p>
							<button>secondary action</button></Card
						>
					</Card>
					<div class="loaf-paragraph-text">
						<h3>make cards your own</h3>
						<p>put whatever you want inside a card: images, videos, or even more cards.</p>
					</div>
					<Card variant="bordered" padded={false} onclick={() => { episodePlaying = !episodePlaying; }}>
						<div class="episode-card">
							<img
								class="episode-card__artwork"
								src="/illustrations/wallpapersden.com_one-piece-4k-elbaf-arc-keyart_3840x2400.jpg"
								alt="the straw hat pirates in elbaph"
							/>
							<div class="episode-card__shade"></div>
							<div class="episode-card__content">
								<div class="episode-card__eyebrow">
									<span>one piece</span>
									<span aria-hidden="true">•</span>
									<span>elbaph arc</span>
								</div>
								<h4>the long-sought elbaph! the big reunion banquet</h4>
								<p class="episode-card__meta">
									episode 1156&nbsp; • &nbsp;season 22, episode 1&nbsp; • &nbsp;23 min&nbsp; •
									&nbsp;apr 5, 2026
								</p>
								<p class="episode-card__summary">
									the straw hats and giant warrior pirates celebrate their reunion as they finally
									set sail for elbaph—but by morning, the sunny and six crewmates have vanished.
								</p>
								<span class="episode-card__action">
									<PlayIcon aria-hidden="true" />
									{episodePlaying ? 'Playing episode' : 'Watch episode'}
								</span>
							</div>
						</div>
					</Card>

					<Card
						variant="elevated"
						title="link card with a bannersrc"
						href="https://github.com/ciabi/loafkit"
						displayUrl="github.com/ciabi/loafkit"
						description="Source and project details."
						imageSrc="/favicon/favicon-96x96.png"
						bannerSrc="/illustrations/wallpapersden.com_one-piece-4k-elbaf-arc-keyart_3840x2400.jpg"
					>
						<div class="loaf-actions">
							<button class="loaf-button loaf-primary">primary action</button>
							<button>secondary action</button>
						</div>
					</Card>

					<div class="section-heading loaf-paragraph-text">
						<h3>native dividers</h3>
						<p>use an hr directly, with optional medium or large thickness classes.</p>
					</div>
					<hr />
					<hr class="loaf-md" />
					<hr class="loaf-lg" />
				</section>

				<section use:reveal class="gallery-section">
					<h2 id="pricing">PricingCards</h2>
					<div class="section-heading loaf-paragraph-text">
						<h3>PricingCards</h3>
						<p>checkmarked plan features, optional content, and consumer supplied actions.</p>
					</div>
					{#snippet pricingDetails()}
						<p class="loaf-subtext">includes a 14 day trial for new workspaces.</p>
					{/snippet}
					{#snippet pricingActions()}
						<button
							type="button"
							class="loaf-primary"
							onclick={() => (pricingActionMessage = 'starter selected for preview.')}
							>choose starter</button
						>
						<button
							type="button"
							onclick={() => (pricingActionMessage = 'starter comparison opened for preview.')}
							>compare plans</button
						>
					{/snippet}
					{#snippet teamPricingActions()}
						<button
							type="button"
							class="loaf-primary"
							onclick={() => (pricingActionMessage = 'team details requested for preview.')}
							>contact sales</button
						>
					{/snippet}
					<div class="pricing-gallery-example">
						<PricingCards
							plans={[
								{
									id: 'starter',
									name: 'starter',
									description: 'for a small project getting organized.',
									price: '$8',
									billing: 'per workspace / month',
									features: [
										{ name: '5 projects' },
										{ name: 'shared task lists', description: 'keep a small team in sync.' }
									],
									content: pricingDetails,
									actions: pricingActions
								},
								{
									id: 'team',
									name: 'team',
									description: 'more room for a growing studio.',
									price: '$18',
									billing: 'per workspace / month',
									features: [
										{ name: 'unlimited projects' },
										{ name: 'team permissions', description: 'give each person the right access.' }
									],
									actions: teamPricingActions
								}
							]}
						/>
					</div>
					<p class="loaf-subtext" aria-live="polite">{pricingActionMessage}</p>
				</section>

				<section use:reveal class="gallery-section loaf-paragraph-text">
					<h2 id="section-navigation">Callout · info, tip, warning and danger</h2>
					<div class="card-grid">
						{#each ['info', 'tip', 'warning', 'danger'] as variant (variant)}
							<Callout variant={variant as 'info' | 'tip' | 'warning' | 'danger'} title={variant}>
								<span
									>each message keeps the page text color and uses the matching flavor accent.</span
								>
							</Callout>
						{/each}
					</div>
					<div style="--loaf-info: #7c3aed">
						<Callout variant="info" title="local info override">this message uses its local --loaf-info value.</Callout>
					</div>
					<Callout variant="warning">
						without a custom title or icon, the variant supplies a clear label and symbol.
					</Callout>
				</section>

				<section use:reveal class="gallery-section">
					<div class="section-heading loaf-paragraph-text">
						<h2 id="dialogs">Dialogs and Popover</h2>
						<p>open a dialog or try the popover.</p>
					</div>
					<h3 id="toast">createToast</h3>
					<div class="component-row">
						<button onclick={() => createToast.success('your note is saved.')}>show confirmation</button>
						<button onclick={() => createToast.error('could not copy the link. try again.', { duration: Infinity, id: 'gallery-copy-error' })}>show copy failure</button>
						<button onclick={() => createToast('the link is ready.', { dismissible: true })}>show with dismiss button</button>
						<button onclick={saveToastNote}>save note with promise</button>
						<button onclick={() => createToast.custom(noteToast, { announcement: 'your note is ready to share.', duration: 8000 })}>show custom note</button>
						<button onclick={() => createToast('your note is pinned.', { id: 'gallery-pin', icon: pinnedToastIcon, iconTheme: { primary: 'var(--loaf-accent)', secondary: 'var(--loaf-surface-secondary)' } })}>pin note · stable id</button>
						<button onclick={() => createToast('your note is unpinned.', { id: 'gallery-pin', icon: unpinnedToastIcon })}>update pinned note</button>
						<button onclick={() => createToast.dismiss()}>dismiss default toasts</button>
						<button onclick={() => createToast.remove()}>remove default toasts now</button>
					</div>
					{#snippet pinnedToastIcon()}<PinIcon width="1.25rem" height="1.25rem" />{/snippet}
					{#snippet unpinnedToastIcon()}<PinOffIcon width="1.25rem" height="1.25rem" />{/snippet}
					{#snippet noteToast(entry: ToastEntry)}
						<Card variant="elevated">
							<div class="component-row"><span>your note is ready to share.</span><button onclick={entry.dismiss}>keep editing</button></div>
						</Card>
					{/snippet}
					<div class="component-row">
						<Selector
							label="placement"
							aria-label="toast placement"
							fullWidth={false}
							selected={$toastSettings.position ?? 'top-center'}
							options={['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].map((position) => ({ value: position, label: position }))}
							onValueChange={(position) => toaster.configure({ position: position as ToastPosition })}
						/>
						<div>
							<label for="gallery-toast-spacing">spacing</label>
							<Input id="gallery-toast-spacing" placeholder="8" type="number" min={0} max={32} step={1}
								width="7rem" value={toastSpacing} onValueInput={editToastSpacing}
								onValueBlur={() => toastSpacing = String(get(toastSettings).spacing ?? 8)} />
						</div>
						<label><input type="checkbox" checked={$toastSettings.reverseOrder ?? false}
							onchange={(event) => toaster.configure({ reverseOrder: event.currentTarget.checked })} /> oldest first</label>
					</div>
					<h3 id="dialog-views">
						SmallDialogView and PickerDialogView
					</h3>
					<div class="component-row">
						<button onclick={openSmallDialog}>open small dialog</button>
						<button onclick={openPickerDialog}>open picker dialog</button>
						<div bind:this={dialogThemeTarget} style="--loaf-accent: #2277d3">
							<button onclick={openThemedDialog}>open in local flavor</button>
						</div>
						<button onclick={openCustomAssetsDialog}>custom dialog images</button>
						<button onclick={() => (composedDialogVisible = true)}>custom dialog · mobile alignment</button>
						<button onclick={() => (customPickerVisible = true)}>custom picker items</button>
						
						<button
							type="button"
							aria-expanded={popoverVisible}
							aria-controls="gallery-popover__popover"
							onclick={() => { popoverVisible = !popoverVisible; }}
						>
							{popoverVisible ? 'close popover' : 'open popover'}
						</button>
					</div>
					{#if containerVisible}
						<DialogContainer
							id="gallery-container"
							aria-label="workspace form"
							bind:close={closeContainer}
							onClose={() => (containerVisible = false)}
						>
							<Card variant="elevated">
								<h3>FormField · label, hint and required state</h3>
								<FormField
									id="gallery-legacy-field"
									label="Workspace name"
									hint="Shared with the composed dialog preview."
									long={false}
									required
									value={dialogInput}
								>
									<Input
										id="gallery-legacy-field"
										placeholder="my workspace"
										bind:value={dialogInput}
									/>
								</FormField>
								<button onclick={closeContainer}>close workspace form</button>
							</Card>
						</DialogContainer>
					{/if}
					<SmallDialogView
						id="gallery-composed-dialog"
						title="your own content"
						Icon={SearchIcon}
						buttons={[{ label: 'save', main: true, timeout: 2000 }]}
						class="gallery-composed-dialog"
						bind:open={composedDialogVisible}
					>
						<div class="custom-dialog">
						<Input
							id="gallery-dialog-input"
							placeholder="type something"
							bind:value={dialogInput}
						/>
						<Card variant="bordered"
							><h3>workspace preview</h3>
							<p>{dialogInput || 'My workspace'}</p>
							<button class="loaf-elevated">invite someone</button></Card
						>
						</div>
					</SmallDialogView>
					<PickerDialogView
						id="gallery-custom-picker"
						title="custom options"
						description="Choose an option."
						items={[{ label: 'first' }, { label: 'second' }]}
						buttons={[{ label: 'done', main: true }]}
						onSelect={(item) => (selectedPickerItem = item.label ?? 'unnamed item')}
						bind:open={customPickerVisible}
					/>
					
					<p class="l">last picker selection: <Tags tags={[{name: selectedPickerItem, color: 'var(--loaf-accent)'}]} /></p>

					<h3 id="popover">Popover · actions and dismissal</h3>
					<div class="popover-stage loaf-paragraph-text">
						<Popover
							id="gallery-popover"
							expanded={popoverVisible}
							onDismiss={() => (popoverVisible = false)}
							title="popover"
							description="quick actions for this workspace."
							style="max-width: 20rem"
						>
							<button class="loaf-primary">popover action</button>
							<div class="gallery-nested-picker">
								<p>open the color picker, then open Format to check its menu above the nested surfaces.</p>
								<ColorPicker id="gallery-nested-color" aria-label="nested popover color" value="#6a5acd" />
							</div>
						</Popover>
					</div>
				</section>

				<section use:reveal class="gallery-section">
					<div class="section-heading loaf-paragraph-text">
						<h2 id="content">content</h2>
						<p>tags, markdown, code, images and carousel.</p>
					</div>
					<h3 id="tags">Tags · default and custom colors</h3>
					<Tags
						class="gallery-customized"
						style="--gallery-customization: tags"
						tags={[
							{ name: 'default' },
							{ name: 'light pastel', color: '#f9e2af' },
							{ name: 'dark plum', color: '#31243d' },
							{ name: 'accent', color: 'var(--loaf-accent)' },
							{ name: 'custom text', color: '#89b4fa', textColor: '#1e1e2e' }
						]}
					/>

					<h3 id="emoticon">Emoticon and Profile · registered images and component artwork</h3>
					<button type="button" onclick={addGalleryEmotion} disabled={galleryEmotionAdded}>
						{galleryEmotionAdded ? 'component emotion added' : 'register a component emotion'}
					</button>
					<div class="emotion-row">
						<Emoticon emotion="happy" size="small" />
						<Emoticon emotion="confused" size="medium" />
						<Emoticon emotion="unamused" size="large" />
						<Emoticon src="/favicon/favicon-96x96.png" alt="custom icon" size="small" />
						{#if galleryEmotionAdded}
							<Emoticon emotion="gallery search" alt="search icon" size="small" />
						{/if}
					</div>

					<Profile name="Loaf" src="/favicon/favicon-96x96.png" />

					<h3 id="displayed-chat-message">ChatMessage</h3>
			
							<ChatMessage author="sam" timestasmp="14:02"
								>what if the internet actually felt free again?</ChatMessage
							>
							<ChatMessage author="wheat" timestamp="14:03">yeah<br />let's build that
								{#snippet actions()}<button
										type="button"
										class="loaf-button banner__reaction"
										style=" background-color: color-mix(in srgb, var(--loaf-accent) 40%, transparent);"
									></button>{/snippet}
							</ChatMessage>
					
					<h3 id="markdown">Markdown · formatted text, links and lists</h3>
					<Markdown source={markdownExample} />

					<button onclick={() => { alternateCode = !alternateCode; }}>switch code source</button>
					<h3 id="codegroup">Codegroup · independent tab groups</h3>
					<Codegroup
						aria-label="install loafkit"
						entries={[
							{ label: 'npm', code: 'npm install @ciabi/loafkit-ui', language: 'bash' },
							{ label: 'pnpm', code: 'pnpm add @ciabi/loafkit-ui', language: 'bash' },
							{
								label: 'component',
								filename: 'welcome.svelte',
								code: '<p>welcome to loafkit.</p>',
								language: 'svelte'
							}
						]}
					/>
					<p class="loaf-subtext">
						use left/right, home and end to select a tab. copy uses only that tab's source.
					</p>
					<Codegroup
						aria-label="run the development server"
						entries={[
							{ label: 'npm', code: 'npm run dev', language: 'bash' },
							{ label: 'pnpm', code: 'pnpm dev', language: 'bash' }
						]}
					/>
					<h3 id="codeblock">Codeblock · dynamic source, copy and bounded scrolling</h3>
					<Codeblock
						class="gallery-customized"
						style="--gallery-customization: code"
						title="card-example.svelte"
						language="svelte"
						code={alternateCode ? '<p>current source: a different example.</p>' : codeExample}
					/>
				
					<h3>native progress and icon actions</h3>
					
					<button type="button" onclick={() => { downloadComplete = !downloadComplete; }}>
						<DownloadIcon width="1.25rem" height="1.25rem" aria-hidden="true" />
						{downloadComplete ? 'Restart download preview' : 'Complete download preview'}
					</button>
					<label for="gallery-progress">Download preview: {downloadComplete ? 100 : 40}%</label>
					<progress id="gallery-progress" value={downloadComplete ? 100 : 40} max="100"></progress>
					<label for="gallery-progress-pending">preparing download (unknown total)</label>
					<progress id="gallery-progress-pending"></progress>
					<!-- Keyboard users need to scroll this bounded region. -->
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<div
						class="gallery-code-scroll"
						tabindex="0"
						role="region"
						aria-label="scrollable code example"
					>
						<Codeblock
							title="long-code.ts"
							language="typescript"
							code={Array.from(
								{ length: 40 },
								(_, index) =>
									`const example${index + 1} = '${'A long value for horizontal scrolling. '.repeat(5)}';`
							).join('\n')}
						/>
					</div>
				</section>

				<section use:reveal class="gallery-section">
					<div class="section-heading loaf-paragraph-text">
						<h2 id="navigation">navigation</h2>
					</div>

					<h3 id="navbar">Navbar, NavbarLogo and NavTab · positions and overflow</h3>
					<div class="nav-previews">
						<label
							><input type="checkbox" bind:checked={galleryNavbarVisible} /> show app navbar (actual
							basket/loaf layout)</label
						>
						<div class="scrollable-nav-preview">
							<Navbar test position="bottom" style="border-radius: var(--loaf-radius-md);">
								<NavTab label="gallery" Icon={GalleryIcon} href="/gallery/" active />
								<NavTab label="test route" Icon={LinkIcon} iconColor="#d6453d" href="/test2" />
								<NavTab label="a very long test route" Icon={LinkIcon} href="/docs/introduction/" />
							</Navbar>
						</div>
						<Navbar test position="left" style="border-radius: var(--loaf-radius-md);">
							<NavbarLogo src="/icons/biology.jpg" alt="ciabi logo" />
							<NavTab label="gallery" Icon={GridIcon} href="/gallery/" active />
							<NavTab label="test route" Icon={LinkIcon} href="/test2" />
							<NavTab label="a very long test route" Icon={LinkIcon} href="/docs/introduction/" />
						</Navbar>
					</div>

					<div class="section-heading loaf-paragraph-text">
						<h3>responsive side positions</h3>
						<p>resize below 600px to see each side navbar move to its named edge.</p>
						<p>
							toggle the app navbar above to compare the real full-height layout without a navbar.
						</p>
					</div>
					<div class="responsive-nav-grid">
						{#each responsiveNavbarPositions as position (position)}
							<div class="responsive-nav-example">
								<code>{position}</code>
								<div class="responsive-nav-preview">
									<Navbar test {position}>
										<NavTab label="gallery" Icon={GridIcon} href="/gallery/" active />
										<NavTab label="test route" Icon={LinkIcon} href="/test2" />
									</Navbar>
								</div>
							</div>
						{/each}
					</div>

					<div class="section-heading loaf-paragraph-text">
						<h3>overflowing tabs</h3>
						<p>click a partly clipped tab to bring it into view inside the navigation bar.</p>
					</div>
					<div class="scrollable-nav-preview">
						<Navbar test position="bottom" style="border-radius: var(--loaf-radius-md);">
							<NavTab label="first" Icon={GridIcon} href="/gallery/#cards" />
							<NavTab label="second" Icon={LinkIcon} href="/gallery/#buttons" />
							<NavTab label="active tab" Icon={GridIcon} href="/gallery/#inputs" active />
							<NavTab label="fourth" Icon={LinkIcon} href="/gallery/#content" />
							<NavTab label="fifth" Icon={GridIcon} href="/gallery/#navigation" />
						</Navbar>
					</div>
					<h3 id="on-this-page">OnThisPage · independent scroll region</h3>
					<div class="gallery-reading">
						<OnThisPage
							title="walk notes"
							scrollContainer={galleryScroller}
							headings={[
								{ id: 'gallery-walk-plan', text: 'Plan the route' },
								{ id: 'gallery-walk-pack', text: 'Pack for the weather' },
								{ id: 'gallery-walk-return', text: 'Leave time to return' }
							]}
						/>
						<div class="gallery-reading__content" bind:this={galleryScroller}>
							<h3 id="gallery-walk-plan">plan the route</h3>
							<p>choose a route with a comfortable place to stop.</p>
							<h3 id="gallery-walk-pack">pack for the weather</h3>
							<p>bring water and a layer for the way back.</p>
							<h3 id="gallery-walk-return">leave time to return</h3>
							<p>check the sunset and tell someone your plan.</p>
						</div>
					</div>

					<h3 id="subnav">SubNav · nested and collapsible groups</h3>
					<SubNav
						label="Gallery section example"
						currentPath="/gallery/"
						items={[
							{
								label: 'getting started',
								collapsible: true,
								open: true,
								children: [{ label: 'gallery overview', href: '/gallery/' }]
							},
							{
								label: 'try the controls',
								collapsible: true,
								open: true,
								children: [
									{ label: 'inputs', href: '#inputs' },
									{
										label: 'more examples',
										children: [{ label: 'callouts', href: '#section-navigation' }]
									}
								]
							}
						]}
					/>

					<p><a href={resolve('docs/introduction/')}>open the guide</a> to try its contents navigation.</p>
					<h3 id="carousel">Carousel</h3>
				
					<Carousel id="gallery-carousel" items={flavorItems} />

					<h3 id="gallery-flavor-picker">FlavorPicker</h3>
					<p>use the site flavor button to open the picker, then choose it again to close it without changing your selection.</p>
				
					<FlavorPicker
						pickerOnly
						ButtonIcon={SiteFlavorIcon}
						flavors={$flavorDefinitions.slice(0, 2)}
						title="choose a local preview"
						description="This inline picker reports a choice without changing the site theme."
						selected={inlineFlavorSelection || $flavor}
						onSelect={(definition) => (inlineFlavorSelection = definition.name)}
					/>
				</section>


				<section use:reveal class="gallery-section">
					<h2 id="workflows">composed workflows</h2>
					<h3>compact plan an event</h3>
					<div style="max-width: 28rem;"><EventForm compact /></div>
					<h3>example workflows</h3>
					<p class="loaf-subtext">the homepage workshop follows the active site flavor. change the site flavor, then switch its examples to check that the preview stays in sync.</p>
					<p class="loaf-subtext">choose a workflow to try. music reads live charts and your configured playlist links.</p>
					<Selector
						label="Composition"
						aria-label="regression composition"
						options={[...examplePages, ...inactiveExamplePages].map((item) => ({ value: item.id, label: item.name }))}
						bind:selected={regressionExample}
					/>
					<div class="gallery-composition">
						{#if regressionExample === 'music'}
							<p class="loaf-subtext">volume sits above the playback buttons. the YouTube popover starts closed and opens when a song plays; closing it pauses playback. check the trigger toggle, Escape and reopening from the player. artists, albums and playlists use clickable Cards, with single-line titles that scroll on hover. use play now to check song titles and artists in the desktop queue and narrow drawer.</p>
						{:else if regressionExample === 'tasks'}
							<p class="loaf-subtext">private invites, inline errors and a live event preview.</p>
						{:else if regressionExample === 'downloader'}
							<p class="loaf-subtext">choose a video quality in settings, then return to save and try the example url.</p>
						{/if}
						{#key regressionExample}{#if inactiveExamplePages.some(item => item.id === regressionExample)}<InactiveExampleView example={regressionExample} />{:else}<ExampleView example={regressionExample} />{/if}{/key}
					</div>
				</section>

				<section use:reveal class="gallery-section" aria-labelledby="docs-reference-gallery">
					<h2 id="docs-reference-gallery"><span id="docs-reference-heading"></span>docs reference and composition</h2>
					<h3 id="docs-search-gallery">docs search</h3>
					<DocsSearch shortcut={false} entries={[
						{ title: 'Field', section: 'forms-and-choices', heading: '', href: '/docs/components/field/', text: 'A field groups a label and input, then connects help and errors with aria-describedby.' },
						{ title: 'Field', section: 'forms-and-choices', heading: 'hint and error together', href: '/docs/components/field/#hint-and-error-together', text: 'connect a persistent hint and validation error with aria-describedby.' },
						{ title: 'Flavors', section: 'customization', heading: '', href: '/docs/foundations/flavors/', text: 'register a custom flavor with semantic color tokens such as --loaf-accent.' }
					]} />
					<CompositionTree pieces={[{name:'Field',children:[{name:'FieldLabel'},{name:'Input'},{name:'FieldDescription',optional:true}]}]} />
					<ApiReference id="gallery-reference" title="reference layout sample" kind="Component" description="illustrative component props for testing this layout; not a public component." entries={[
						{name:'itemContent',default:'undefined',type:'Snippet<[DialogPickerItem, number]>',description:'custom content inside the choice button.'},
						{name:'open',default:'true',type:'boolean',bindable:true,description:'whether the example dialog is open.'},
						{name:'id',default:'—',type:'string',required:true,description:'unique example ID.'},
						{name:'disabled',default:'false',type:'boolean',description:'makes the example control unavailable.'},
						{name:'value',default:'0',type:'number',description:'initial numeric value.'},
						{name:'label',default:"''",type:'string',description:'visible example label.'},
						{name:'Icon',default:'null',type:'Component | null',description:'optional visual component.'},
						{name:'items',default:'[]',type:'string[]',description:'example choices.'},
						{name:'options',default:'{}',type:'Record<string, string>',description:'named example options.'},
						{name:'literal',default:"'undefined'",type:'string',description:'literal text value.'},
						{name:'onclick',default:'undefined',type:'(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => void',description:'handles example activation.'}
					]} />
				</section>
			</div>
			<aside class="gallery-toc">{@render contents()}</aside>
		</div>
		<div class="gallery-side-toc">
			<button
				class="gallery-toc-toggle"
				aria-label="on this page"
				aria-expanded={tocOpen}
				aria-controls="gallery-toc-panel__popover"
				onclick={() => { tocOpen = !tocOpen; }}
			><ChevronLeft /></button>
			<Popover
				id="gallery-toc-panel"
				class="gallery-toc-panel"
				expanded={tocOpen}
				onDismiss={() => (tocOpen = false)}
			>
				{@render contents()}
			</Popover>
		</div>
	</PageContainer>
</div>





<style>
	.custom-dialog {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}
	.gallery-settings-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
		width: min(100%, 18rem);
		padding: 0.75rem;
		border: 1px solid var(--loaf-border-color);
	}
	.gallery-page {
		height: 100%;
		max-height: 100dvh;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior-y: contain;
		scroll-padding-block: 1rem;
	}
	.gallery-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 12rem;
		gap: 2rem;
		align-items: start;
	}
	.gallery-toc {
		position: sticky;
		top: 1rem;
	}
	:global(.gallery-page-toc) {
		max-height: calc(100dvh - 2rem);
	}
	:global(.gallery-page-toc .on-this-page__list) {
		min-height: 0;
		max-height: calc(100dvh - 5rem);
		padding-block-end: 0.125rem;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.gallery-side-toc {
		display: none;
	}
	@media (max-width: 1200px) {
		.gallery-layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.gallery-toc {
			display: none;
		}
		.gallery-side-toc {
			display: block;
			position: fixed;
			right: var(--loaf-safe-area-right);
			top: calc(40% - 3rem);
			z-index: 4;
		}
		.gallery-toc-toggle {
			margin-top: 3rem;
			min-width: 2.75rem;
			min-height: 2.75rem;
			border-radius: var(--loaf-radius-md) 0 0 var(--loaf-radius-md);
		}
		.gallery-toc-toggle :global(svg) {
			transition: transform 200ms var(--loaf-ease-fluid);
		}
		.gallery-toc-toggle[aria-expanded='true'] :global(svg) {
			transform: rotate(180deg);
		}
		:global(.popover-container.gallery-toc-panel) {
			position: absolute;
			right: calc(100% + 0.25rem);
			top: 0;
			width: min(17rem, calc(100vw - 9rem));
			max-width: none;
			min-height: 0;
			max-height: min(24rem, 48dvh);
			padding: 0.75rem;
			overflow: hidden;
		}
		:global(.gallery-toc-panel .gallery-page-toc) {
			max-height: calc(min(24rem, 48dvh) - 4rem);
		}
		:global(.gallery-toc-panel .gallery-page-toc .on-this-page__list) {
			max-height: calc(min(24rem, 48dvh) - 6.5rem);
		}
	}
	.gallery-examples {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	.gallery-jump {
		display: none;
	}
	.gallery-section h3 {
		scroll-margin-block-start: 1rem;
	}
	@media (max-width: 850px) {
		.gallery-layout {
			display: block;
		}
		.gallery-jump {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: 0.5rem;
			position: sticky;
			top: 0;
			z-index: 5;
			padding-block: 0.75rem;
			padding-inline-end: 3rem;
			background: var(--loaf-surface);
			border-bottom: 1px solid var(--loaf-border-color);
		}
		.gallery-jump select {
			flex: 1;
			min-width: 0;
			max-width: 100%;
		}
		.gallery-page {
			scroll-padding-block-start: 7rem;
		}
	}
	@media (max-width: 600px) {
		:global(#basket:has(> .navbar[data-position='bottom']:not(.test))) .gallery-page,
		:global(#basket:has(> .navbar[data-position$='-bottom']:not(.test))) .gallery-page {
			max-height: calc(100dvh - var(--loaf-mobile-navbar-bottom-safe-height));
		}

		:global(.popover-container.gallery-toc-panel) {
			width: min(17rem, calc(100vw - 5rem));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.gallery-toc-toggle :global(svg) {
			transition: none;
		}
	}
	.selector-clipping-demo {
		max-width: 28rem;
	}
	.selector-clipping-demo__scroller {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 15rem;
		height: 14rem;
		padding: 0.75rem;
		overflow-y: auto;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
	}
	.selector-clipping-demo__space {
		font-size: 0.8rem;
		color: var(--loaf-text);
	}
	.gallery-reading {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: 1rem;
	}
	.gallery-reading__content {
		height: 15rem;
		overflow: auto;
	}
	.gallery-reading__content > p {
		min-height: 12rem;
	}
	.checklist-detail {
		display: block;
	}
	.gallery-composition {
		padding: 1rem;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		min-width: 0;
	}
	.pricing-gallery-example {
		max-width: 100%;
		min-width: 0;
	}
	.gallery-code-scroll {
		display: flex;
		flex-direction: column;
		max-height: 16rem;
		min-width: 0;
		overflow: auto;
	}

	:global(.gallery-flavor-dialog .small-dialog) {
		width: min(54rem, calc(100vw - 5rem));
		max-width: 54rem;
		max-height: 85dvh;
	}

	.flavor-form,
	.flavor-form__colors {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.flavor-form {
		width: 100%;
		text-align: left;
	}

	.flavor-form__colors {
		min-width: 0;
		margin: 0;
		padding: 1rem;
		border: 0.0625rem solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
	}

	.flavor-form__color-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 1rem;
	}

	.flavor-form__color-control {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.flavor-form__color-control :global(.input-wrapper) {
		min-width: 0;
	}

	.flavor-form__swatch {
		width: 2rem;
		height: 2rem;
		flex: none;
		border: 0.0625rem solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
	}

	.flavor-form__actions {
		justify-content: flex-end;
	}

	.hero,
	.gallery-section,
	.section-heading,
	.stack {
		display: flex;
		flex-direction: column;
	}

	.gallery-section {
		gap: 1rem;
		padding-block: 0.5rem 1.5rem;
		border-bottom: 0.0625rem solid var(--loaf-button-stroke);
		scroll-margin-block-start: 1rem;
	}

	.section-heading {
		gap: 0.25rem;
	}

	.inline-link-example {
		margin: 0;
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 1rem;
	}

	.episode-card {
		position: relative;
		display: block;
		width: 100%;
		min-height: clamp(28rem, 58vw, 40rem);
		overflow: hidden;
		padding: 0;
		border: 0;
		border-radius: calc(var(--loaf-radius-lg) - 0.1875rem);
		background: #07131c;
		color: #fff;
		text-align: left;
		isolation: isolate;
	}

	.episode-card__artwork,
	.episode-card__shade {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.episode-card__artwork {
		object-fit: cover;
		object-position: center 34%;
		transition: transform 0.45s ease;
	}

	.episode-card__shade {
		background: linear-gradient(
			to bottom,
			transparent 42%,
			rgb(4 10 16 / 0.2) 56%,
			rgb(4 10 16 / 0.92) 78%,
			#040a10 100%
		);
		pointer-events: none;
	}

	.episode-card__content {
		position: absolute;
		z-index: 1;
		inset: auto 0 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.65rem;
		padding: clamp(1.25rem, 4vw, 2.25rem);
	}

	.episode-card__eyebrow,
	.episode-card__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin: 0;
		color: rgb(255 255 255 / 0.76);
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.episode-card h4 {
		max-width: 44rem;
		margin: 0;
		font-size: clamp(1.4rem, 4vw, 2.35rem);
		line-height: 1.08;
		text-wrap: balance;
	}

	.episode-card__meta {
		letter-spacing: 0;
		text-transform: none;
	}

	.episode-card__summary {
		max-width: 48rem;
		margin: 0;
		color: rgb(255 255 255 / 0.86);
		font-size: 0.92rem;
		line-height: 1.5;
	}

	.episode-card__action {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.2rem;
		padding: 0.6rem 0.85rem;
		border-radius: var(--loaf-radius-md);
		background: rgb(255 255 255 / 0.94);
		color: #07131c;
		font-size: 0.875rem;
		font-weight: 700;
	}

	.episode-card__action :global(svg) {
		width: 1.05rem;
		height: 1.05rem;
	}

	.episode-card:hover .episode-card__artwork {
		transform: scale(1.02);
	}

	.component-row,
	.emotion-row,
	.nav-previews {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.effect-samples {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
		gap: 0.75rem;
		width: 100%;
	}

	.effect-samples__item {
		padding: 1rem;
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-button-default-background);
	}

	.effect-samples__item--border,
	.effect-samples__item--both {
		border: 0.0625rem solid var(--loaf-button-stroke);
	}

	.effect-samples__item--shadow,
	.effect-samples__item--both {
		box-shadow: var(--loaf-button-box-shadow);
	}

	.stack {
		gap: 1rem;
	}

	.popover-stage {
		min-height: 9rem;
	}

	.gallery-picker-choice {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		background: var(--loaf-accent-secondary);
		color: var(--loaf-text);
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.gallery-picker-choice { color: oklch(from var(--loaf-accent-secondary) clamp(0, sign(0.7 - l), 1) 0 0 / 1); }
	}

	.contrast-demo { --loaf-accent: #2277d3; }
	.contrast-demo:hover .loaf-primary { --loaf-accent: #166534; }

	.nav-previews {
		align-items: stretch;
	}

	.scrollable-nav-preview {
		width: min(100%, 18rem);
	}

	.responsive-nav-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.75rem;
		width: 100%;
	}

	.responsive-nav-example {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.responsive-nav-preview {
		position: relative;
		height: 15rem;
		overflow: hidden;
		border: 0.0625rem solid var(--loaf-button-stroke);
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface);
	}

	.responsive-nav-preview :global(.navbar.test) {
		position: absolute;
	}

	@media only screen and (max-width: 37.5rem) {
		.episode-card {
			min-height: 34rem;
		}

		.episode-card__summary {
			display: -webkit-box;
			overflow: hidden;
			line-clamp: 3;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 3;
		}

		.component-row {
			align-items: stretch;
			flex-direction: column;
		}

		.component-row > :global(*) {
			width: 100%;
		}
	}
</style>
