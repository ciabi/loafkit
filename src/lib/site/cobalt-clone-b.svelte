<script lang="ts">
	import Cancel01Icon from '@iconify-svelte/hugeicons/cancel-01';
	import Download01Icon from '@iconify-svelte/hugeicons/download-01';
	import InformationCircleIcon from '@iconify-svelte/hugeicons/information-circle';
	import Refresh01Icon from '@iconify-svelte/hugeicons/refresh-01';
	import Settings01Icon from '@iconify-svelte/hugeicons/settings-01';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Callout from '../components/misc/callout.svelte';
	import FieldDescription from '../components/misc/field-description.svelte';
	import Tags from '../components/misc/Tags.svelte';
	import Navbar from '../components/nav/Navbar.svelte';
	import NavTab from '../components/nav/NavTab.svelte';
	import SubNav from '../components/nav/SubNav.svelte';
	import { createToast } from '../state/toasts.js';

	type ViewName = 'save' | 'remux' | 'settings' | 'about';
	type DownloadMode = 'auto' | 'audio' | 'mute';
	type ThemeChoice = 'auto' | 'light' | 'dark';
	type SettingsCategory =
		| 'appearance'
		| 'accessibility'
		| 'video'
		| 'audio'
		| 'metadata'
		| 'local processing'
		| 'instances'
		| 'privacy'
		| 'advanced';

	const instanceId = $props.id();
	const hintId = `${instanceId}-hint`;

	let view = $state<ViewName>('save');
	let linkValue = $state('');
	let linkError = $state('');
	let downloadMode = $state<DownloadMode>('auto');
	let settingsCategory = $state<SettingsCategory>('appearance');
	let themeChoice = $state<ThemeChoice>('auto');
	let languageChoice = $state('automatic');

	const modes: DownloadMode[] = ['auto', 'audio', 'mute'];
	const themes: ThemeChoice[] = ['auto', 'light', 'dark'];
	const settingsCategories: SettingsCategory[] = [
		'appearance',
		'accessibility',
		'video',
		'audio',
		'metadata',
		'local processing',
		'instances',
		'privacy',
		'advanced'
	];
	const settingsItems = settingsCategories.map((name) => ({
		label: name,
		href: `#${name.replace(/ /g, '-')}`
	}));
	const languageOptions = [
		{ value: 'automatic', label: 'automatic' },
		{ value: 'english', label: 'english' },
		{ value: 'русский', label: 'русский' }
	];
	const serviceTags = [
		'youtube',
		'twitter',
		'tiktok',
		'instagram',
		'reddit',
		'soundcloud',
		'twitch',
		'vimeo'
	].map((name) => ({ name }));
	const remuxFormats = ['mp4', 'webm', 'mp3', 'ogg', 'opus', 'wav', 'm4a'].map((name) => ({
		name
	}));

	const navTargets: Record<string, ViewName> = {
		'#save': 'save',
		'#remux': 'remux',
		'#settings': 'settings',
		'#about': 'about'
	};
	const settingsSlug = $derived(settingsCategory.replace(/ /g, '-'));

	function isPlainLeftClick(event: MouseEvent) {
		return (
			event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
		);
	}

	function handleNavClick(event: MouseEvent) {
		if (!(event.target instanceof Element)) return;
		const anchor = event.target.closest('a[href]');
		const next = anchor ? navTargets[anchor.getAttribute('href') ?? ''] : undefined;
		if (!next || !isPlainLeftClick(event)) return;
		event.preventDefault();
		view = next;
	}

	function handleSettingsClick(event: MouseEvent) {
		if (!(event.target instanceof Element)) return;
		const anchor = event.target.closest('a[href^="#"]');
		if (!anchor || !isPlainLeftClick(event)) return;
		const slug = (anchor.getAttribute('href') ?? '').slice(1);
		const category = settingsCategories.find((name) => name.replace(/ /g, '-') === slug);
		if (!category) return;
		event.preventDefault();
		settingsCategory = category;
	}

	function clearLink() {
		linkValue = '';
		linkError = '';
	}

	function attemptDownload() {
		const value = linkValue.trim();
		if (!value) {
			linkError = 'paste a link first.';
			return;
		}
		let parsed: URL;
		try {
			parsed = new URL(value);
		} catch {
			linkError = 'that does not look like a link.';
			return;
		}
		if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
			linkError = 'links need to start with http:// or https://.';
			return;
		}
		linkError = '';
		createToast(
			'that link checks out, but this example has no download backend, so nothing was fetched.',
			{ id: 'cobalt-b-download', duration: 6000 }
		);
	}

	async function pasteLink(andDownload: boolean) {
		if (!navigator.clipboard?.readText) {
			createToast.error(
				'this browser will not share the clipboard. paste the link by hand instead.',
				{
					id: 'cobalt-b-clipboard'
				}
			);
			return;
		}
		let text = '';
		try {
			text = (await navigator.clipboard.readText()).trim();
		} catch {
			createToast.error('the browser blocked clipboard access. paste the link by hand.', {
				id: 'cobalt-b-clipboard'
			});
			return;
		}
		if (!text) {
			createToast.error('your clipboard is empty.', { id: 'cobalt-b-clipboard' });
			return;
		}
		linkValue = text;
		linkError = '';
		if (andDownload) {
			attemptDownload();
		} else {
			createToast.success('link pasted from your clipboard.', { id: 'cobalt-b-clipboard' });
		}
	}
</script>

<div class="cobalt-b">
	<div class="cobalt-b__nav" role="presentation" onclick={handleNavClick}>
		<Navbar test position="left-bottom">
			<NavTab Icon={Download01Icon} href="#save" label="save" active={view === 'save'} />
			<NavTab Icon={Refresh01Icon} href="#remux" label="remux" active={view === 'remux'} />
			<NavTab
				Icon={Settings01Icon}
				href="#settings"
				label="settings"
				active={view === 'settings'}
			/>
			<NavTab Icon={InformationCircleIcon} href="#about" label="about" active={view === 'about'} />
		</Navbar>
	</div>
	<div class="cobalt-b__main">
		{#if view === 'save'}
			<section class="cobalt-b__view cobalt-b__view--save" aria-label="save a link">
				<div class="cobalt-b__omnibox">
					<div class="cobalt-b__input-container">
						<div class="cobalt-b__input-slot">
							<Input
								placeholder="paste the link here"
								bind:value={linkValue}
								maxLength={512}
								autocomplete="off"
								spellcheck={false}
								aria-label="link input area"
								aria-invalid={linkError ? 'true' : undefined}
								aria-describedby={hintId}
								onValueInput={() => (linkError = '')}
							/>
						</div>
						{#if linkValue.trim()}
							<button
								type="button"
								class="cobalt-b__clear"
								aria-label="clear the link"
								onclick={clearLink}
							>
								<Cancel01Icon />
							</button>
						{/if}
					</div>
					<button
						type="button"
						class="cobalt-b__download"
						aria-label="download"
						onclick={attemptDownload}>>></button
					>
				</div>
				{#if linkError}
					<p class="cobalt-b__error" role="alert">{linkError}</p>
				{/if}
				<FieldDescription id={hintId}>
					the link stays on this page. nothing is uploaded or fetched.
				</FieldDescription>
				<Switcher aria-label="download mode">
					{#each modes as mode (mode)}
						<button
							type="button"
							class:loaf-active={downloadMode === mode}
							aria-pressed={downloadMode === mode}
							onclick={() => (downloadMode = mode)}
						>
							{mode}
						</button>
					{/each}
				</Switcher>
				<div class="cobalt-b__paste-row">
					<button type="button" onclick={() => pasteLink(false)}>paste</button>
					<button type="button" onclick={() => pasteLink(true)}>paste and download</button>
				</div>
				<details class="cobalt-b__services">
					<summary>supported services</summary>
					<Tags tags={serviceTags} />
				</details>
				<div class="cobalt-b__disclosure">
					<Callout variant="info" title="no backend connected">
						this example walks the cobalt workflow without a download service. pressing download
						checks your link and says so. nothing is fetched, converted or saved.
					</Callout>
				</div>
			</section>
		{:else if view === 'remux'}
			<section class="cobalt-b__view" aria-label="remux">
				<h2 class="cobalt-b__heading">remux</h2>
				<p class="cobalt-b__text">
					cobalt remuxes media locally, in your browser. no upload needed. it works across these
					containers:
				</p>
				<Tags tags={remuxFormats} />
				<Callout variant="warning" title="not included here">
					this example does not ship a remux engine. nothing is converted or downloaded.
				</Callout>
			</section>
		{:else if view === 'settings'}
			<section class="cobalt-b__view cobalt-b__view--settings" aria-label="settings">
				<h2 class="cobalt-b__heading">settings</h2>
				<div class="cobalt-b__settings">
					<div class="cobalt-b__settings-nav" role="presentation" onclick={handleSettingsClick}>
						<SubNav
							items={settingsItems}
							currentPath={`#${settingsSlug}`}
							label="settings categories"
						/>
					</div>
					<div class="cobalt-b__settings-panel">
						{#if settingsCategory === 'appearance'}
							<Switcher
								aria-label="theme"
								description="kept to itself in this example. it does not change the page around it."
							>
								{#each themes as theme (theme)}
									<button
										type="button"
										class:loaf-active={themeChoice === theme}
										aria-pressed={themeChoice === theme}
										onclick={() => (themeChoice = theme)}
									>
										{theme}
									</button>
								{/each}
							</Switcher>
							<Selector
								label="language"
								options={languageOptions}
								bind:selected={languageChoice}
								fullWidth={false}
							/>
						{:else if settingsCategory === 'privacy'}
							<p class="cobalt-b__text">this example does not send your link anywhere.</p>
							<ul class="cobalt-b__list">
								<li>no backend is connected. nothing is fetched, converted or saved.</li>
								<li>your clipboard is only read when you press paste or paste and download.</li>
								<li>settings choices stay inside this example.</li>
							</ul>
						{:else if settingsCategory === 'local processing'}
							<p class="cobalt-b__text">
								cobalt remuxes media locally, in your browser. the remux tab shows what that means.
							</p>
							<p class="cobalt-b__text">this example does not include a remux engine.</p>
						{:else}
							<p class="cobalt-b__text">
								this example does not reimplement cobalt's {settingsCategory} settings. it is listed so
								the navigation matches cobalt's layout.
							</p>
						{/if}
					</div>
				</div>
			</section>
		{:else}
			<section class="cobalt-b__view" aria-label="about">
				<h2 class="cobalt-b__heading">about</h2>
				<p class="cobalt-b__text">
					cobalt-clone-b studies the cobalt.tools workflow using loafkit components and semantic
					tokens.
				</p>
				<ul class="cobalt-b__list">
					<li>
						it shows the cobalt interface: link input, save modes, paste actions and settings.
					</li>
					<li>it has no download backend. nothing is fetched, converted or saved.</li>
					<li>
						it is not affiliated with the cobalt project. the real thing lives at
						<a href="https://cobalt.tools" rel="noopener" target="_blank">cobalt.tools</a>.
					</li>
				</ul>
			</section>
		{/if}
	</div>
</div>

<style>
	.cobalt-b {
		display: flex;
		flex-direction: row;
		align-items: stretch;
		min-height: 26rem;
		background: var(--loaf-surface);
		border: 0.0625rem solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		overflow: hidden;
		font-family: var(--loaf-font-family-code, var(--loaf-code-font));
	}

	.cobalt-b__nav {
		display: flex;
		flex: 0 0 auto;
	}

	.cobalt-b__main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.cobalt-b__view {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-md);
		padding: var(--loaf-spacing-xl);
		width: min(100%, 42rem);
		margin-inline: auto;
	}

	.cobalt-b__view--save {
		align-items: center;
	}

	.cobalt-b__omnibox {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--loaf-spacing-sm);
		width: min(100%, 38rem);
	}

	.cobalt-b__input-container {
		display: flex;
		flex: 1;
		min-width: 0;
		align-items: center;
		gap: var(--loaf-spacing-sm);
	}

	.cobalt-b__input-slot {
		flex: 1;
		min-width: 0;
	}

	.cobalt-b__clear {
		flex: 0 0 auto;
		padding: var(--loaf-spacing-sm);
		background: transparent;
		border-color: transparent;
		box-shadow: none;
	}

	.cobalt-b__clear :global(svg) {
		width: 1.125rem;
		height: 1.125rem;
	}

	.cobalt-b__download {
		flex: 0 0 auto;
	}

	.cobalt-b__error {
		margin: 0;
		font-size: 0.9rem;
		color: var(--loaf-error);
	}

	.cobalt-b__heading {
		margin: 0;
		font-size: 1.1rem;
	}

	.cobalt-b__text {
		margin: 0;
		line-height: var(--loaf-line-height-readable, var(--loaf-readable-line-height));
	}

	.cobalt-b__list {
		margin: 0;
		padding-inline-start: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-sm);
		line-height: var(--loaf-line-height-readable, var(--loaf-readable-line-height));
	}

	.cobalt-b__paste-row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--loaf-spacing-sm);
	}

	.cobalt-b__services summary {
		cursor: pointer;
		font-size: 0.9rem;
		color: var(--loaf-text-muted);
	}

	.cobalt-b__services[open] summary {
		margin-block-end: var(--loaf-spacing-sm);
	}

	.cobalt-b__disclosure {
		width: min(100%, 38rem);
	}

	.cobalt-b__settings {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		gap: var(--loaf-spacing-xl);
	}

	.cobalt-b__settings-nav {
		flex: 0 0 auto;
		min-width: 10rem;
	}

	.cobalt-b__settings-panel {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-md);
	}

	@media screen and (max-width: 600px), (max-height: 500px) {
		.cobalt-b {
			flex-direction: column;
		}

		.cobalt-b__nav {
			order: 2;
		}

		.cobalt-b__main {
			order: 1;
		}

		.cobalt-b__settings {
			flex-direction: column;
		}

		.cobalt-b__settings-nav {
			min-width: 0;
		}
	}
</style>
