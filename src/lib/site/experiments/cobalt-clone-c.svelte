<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import Navbar from '$components/nav/Navbar.svelte';
	import NavTab from '$components/nav/NavTab.svelte';
	import Input from '$components/inputs-and-buttons/Input.svelte';
	import Switcher from '$components/inputs-and-buttons/Switcher.svelte';
	import Toggle from '$components/inputs-and-buttons/Toggle.svelte';
	import Popover from '$components/misc/Popover.svelte';
	import Tags from '$components/misc/Tags.svelte';
	import Emoticon from '$components/misc/Emoticon.svelte';
	import Toasts from '$components/misc/Toasts.svelte';
	import SubNav, { type SectionLink } from '$components/nav/SubNav.svelte';
	import LinkIcon from '$components/icons/link.svelte';
	import { toaster } from '$lib/state/toasts.js';
	import { flavor } from '$lib/state/flavors';
	import type { Tag } from '$lib/types/tag.js';
	import SaveIcon from '@iconify-svelte/hugeicons/download-01';
	import RemuxIcon from '@iconify-svelte/hugeicons/exchange-01';
	import SettingsIcon from '@iconify-svelte/hugeicons/settings-01';
	import DonateIcon from '@iconify-svelte/hugeicons/heart';
	import UpdatesIcon from '@iconify-svelte/hugeicons/sparkles';
	import AboutIcon from '@iconify-svelte/hugeicons/information-circle';
	import QueueIcon from '@iconify-svelte/hugeicons/list';
	import ServicesIcon from '@iconify-svelte/hugeicons/grid-view';
	import PasteIcon from '@iconify-svelte/hugeicons/clipboard-paste';
	import ClearIcon from '@iconify-svelte/hugeicons/cancel-01';
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import UploadIcon from '@iconify-svelte/hugeicons/upload-01';
	import CopyIcon from '@iconify-svelte/hugeicons/copy-link';

	type ViewId = 'save' | 'remux' | 'settings' | 'donate' | 'updates' | 'about';

	const VIEWS: ViewId[] = ['save', 'remux', 'settings', 'donate', 'updates', 'about'];
	const THEME_KEY = 'cobalt-clone-c-theme';
	const LIGHT_FLAVOR = 'skypiea';
	const DARK_FLAVOR = 'catppuccin mocha mauve';

	let view = $state<ViewId>('save');
	let servicesOpen = $state(false);
	let link = $state('');
	let mode = $state('auto');
	let theme = $state<'auto' | 'light' | 'dark'>('auto');
	let settingsSection = $state('theme');
	let aboutSection = $state('whats-cobalt');
	let donateMethod = $state('one-time');
	let donateAmount = $state('10');
	let customAmount = $state('');
	let remuxFiles = $state<string[]>([]);
	let reducedMotion = $state(false);
	let advancedMode = $state(false);
	let rememberHistory = $state(true);
	let filenameTemplate = $state('{title} [{platform}]');
	let videoQuality = $state('max');
	let useOwnInstance = $state(false);
	let instanceUrl = $state('');

	const MODES = [
		{ label: 'auto', value: 'auto' },
		{ label: 'audio', value: 'audio' },
		{ label: 'mute', value: 'mute' }
	];

	const THEME_OPTIONS = [
		{ label: 'auto', value: 'auto' },
		{ label: 'light', value: 'light' },
		{ label: 'dark', value: 'dark' }
	];

	const QUALITY_OPTIONS = [
		{ label: 'max', value: 'max' },
		{ label: 'medium', value: 'medium' },
		{ label: 'low', value: 'low' }
	];

	const DONATE_METHODS = [
		{ label: 'one-time donation', value: 'one-time' },
		{ label: 'recurring donation', value: 'recurring' }
	];

	const AMOUNTS = [
		{ value: '5', note: 'a cup of coffee' },
		{ value: '10', note: 'a full-size pizza' },
		{ value: '15', note: 'a full lunch' },
		{ value: '25', note: 'a weekend of groceries' }
	];

	const SERVICES: Tag[] = [
		{ name: 'youtube' },
		{ name: 'twitter' },
		{ name: 'tiktok' },
		{ name: 'instagram' },
		{ name: 'reddit' },
		{ name: 'twitch' },
		{ name: 'vimeo' },
		{ name: 'dailymotion' },
		{ name: 'soundcloud' },
		{ name: 'facebook' }
	];

	const SETTINGS_ITEMS: SectionLink[] = [
		{
			label: 'appearance & accessibility',
			children: [
				{ label: 'theme', href: '#settings/theme' },
				{ label: 'reduced motion', href: '#settings/motion' }
			]
		},
		{
			label: 'video, audio & metadata',
			children: [
				{ label: 'filename template', href: '#settings/filename' },
				{ label: 'video quality', href: '#settings/quality' }
			]
		},
		{
			label: 'local processing & instances',
			children: [{ label: 'own instance', href: '#settings/instance' }]
		},
		{
			label: 'privacy & advanced',
			children: [
				{ label: 'advanced mode', href: '#settings/advanced' },
				{ label: 'download history', href: '#settings/history' }
			]
		}
	];

	const ABOUT_ITEMS: SectionLink[] = [
		{ label: "what's cobalt?", href: '#about/whats-cobalt' },
		{ label: 'community & support', href: '#about/community' },
		{ label: 'privacy policy', href: '#about/privacy' },
		{ label: 'terms and ethics', href: '#about/terms' },
		{ label: 'thanks & licenses', href: '#about/licenses' }
	];

	const SETTING_SECTION_IDS = ['theme', 'motion', 'filename', 'quality', 'instance', 'advanced', 'history'];
	const ABOUT_SECTION_IDS = ['whats-cobalt', 'community', 'privacy', 'terms', 'licenses'];

	const UPDATES = [
		{
			version: '11.2',
			date: 'June 30, 2025',
			title: 'remux, reborn',
			sections: [
				{
					heading: 'drag & drop, again',
					body: 'the remux tab accepts files straight from your desktop. drop a folder of clips and cobalt rewraps them without re-encoding.'
				},
				{
					heading: 'on-device processing',
					body: 'remux runs entirely in your browser. nothing is uploaded, nothing is stored, and the queue works while your laptop sleeps.'
				}
			]
		},
		{
			version: '11.1',
			date: 'May 12, 2025',
			title: 'faster instances, kinder errors',
			sections: [
				{
					heading: 'instance health checks',
					body: 'cobalt now probes public instances and quietly prefers the ones that answer fastest.'
				},
				{
					heading: 'errors you can read',
					body: 'failure dialogs explain what happened and what to try next, instead of a bare status code.'
				}
			]
		}
	];

	let previousFlavor = '';

	function applyThemeFlavor(): void {
		const dark =
			theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
		flavor.set(dark ? DARK_FLAVOR : LIGHT_FLAVOR);
	}

	function setTheme(next: 'auto' | 'light' | 'dark'): void {
		theme = next;
		try {
			window.localStorage.setItem(THEME_KEY, next);
		} catch {
			// storage can be unavailable; the choice still applies in memory
		}
		applyThemeFlavor();
	}

	let hash = $state('');

	function applyHash(): void {
		hash = window.location.hash;
		const raw = hash.replace(/^#/, '');
		if (!raw) return;
		const [head, sub] = raw.split('/');
		if (!VIEWS.includes(head as ViewId)) return;
		view = head as ViewId;
		if (view === 'settings') settingsSection = sub && SETTING_SECTION_IDS.includes(sub) ? sub : 'theme';
		if (view === 'about') aboutSection = sub && ABOUT_SECTION_IDS.includes(sub) ? sub : 'whats-cobalt';
	}

	async function pasteFromClipboard(): Promise<void> {
		try {
			const text = (await navigator.clipboard.readText()).trim();
			if (text) {
				link = text;
				toaster.show('link pasted from clipboard', { type: 'success' });
			} else {
				toaster.show('clipboard is empty', { type: 'blank' });
			}
		} catch {
			toaster.show('clipboard unavailable in this browser', { type: 'error' });
		}
	}

	function startDownload(): void {
		const url = link.trim();
		if (!url) return;
		toaster.show(`queued ${url} for download (demo)`, { type: 'success' });
	}

	async function shareLink(): Promise<void> {
		try {
			await navigator.clipboard.writeText(window.location.href);
			toaster.show('link copied, go spread the word', { type: 'success' });
		} catch {
			toaster.show('clipboard unavailable in this browser', { type: 'error' });
		}
	}

	function donate(): void {
		const amount = customAmount.trim() || donateAmount;
		toaster.show(`thanks! ${donateMethod} donation of $${amount} (demo)`, { type: 'success' });
	}

	function onRemuxChange(event: Event): void {
		remuxFiles = [...(event.currentTarget as HTMLInputElement).files ?? []].map((file) => file.name);
	}

	onMount(() => {
		const onHash = (): void => applyHash();
		applyHash();
		window.addEventListener('hashchange', onHash);

		try {
			const saved = window.localStorage.getItem(THEME_KEY);
			if (saved === 'auto' || saved === 'light' || saved === 'dark') theme = saved;
		} catch {
			// fall back to the default theme
		}

		previousFlavor = get(flavor);
		// the site layout initializes flavors in its own onMount; apply after it
		queueMicrotask(applyThemeFlavor);

		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const onMedia = (): void => {
			if (theme === 'auto') applyThemeFlavor();
		};
		media.addEventListener('change', onMedia);

		return () => {
			window.removeEventListener('hashchange', onHash);
			media.removeEventListener('change', onMedia);
			if (previousFlavor) flavor.set(previousFlavor);
		};
	});
</script>

<div class="cobalt-clone-c">
	<Navbar test ariaLabel="tabs panel" position="left">
		<div class="clone-nav-group">
			<NavTab Icon={SaveIcon} href="#save" label="save" active={view === 'save'} />
			<span class="clone-tab-wrap">
				<NavTab Icon={RemuxIcon} href="#remux" label="remux" active={view === 'remux'} />
				<span class="clone-beta" aria-hidden="true">β</span>
			</span>
		</div>
		<div class="clone-nav-spacer" aria-hidden="true"></div>
		<div class="clone-nav-group">
			<NavTab Icon={SettingsIcon} href="#settings" label="settings" active={view === 'settings'} />
			<NavTab Icon={DonateIcon} href="#donate" label="donate" active={view === 'donate'} />
			<NavTab Icon={UpdatesIcon} href="#updates" label="updates" active={view === 'updates'} />
			<NavTab Icon={AboutIcon} href="#about" label="about" active={view === 'about'} />
		</div>
	</Navbar>

	<div class="clone-content">
		<button class="loaf-button clone-queue" type="button" aria-label="processing queue">
			<QueueIcon aria-hidden="true" />
			<span class="clone-queue-count">0</span>
		</button>

		<div class="clone-services">
			<button
				class="loaf-button clone-services-button"
				type="button"
				aria-controls="clone-services__popover"
				aria-expanded={servicesOpen}
				onclick={() => (servicesOpen = !servicesOpen)}
			>
				<ServicesIcon aria-hidden="true" />
				show supported services
			</button>
			<Popover
				id="clone-services"
				expanded={servicesOpen}
				onDismiss={() => (servicesOpen = false)}
				title="supported services"
				style="position: absolute; top: 2.75rem; left: 50%; translate: -50% 0; transform-origin: top center; width: max-content; max-width: min(20rem, calc(100vw - 2rem)); max-height: none;"
			>
				<Tags tags={SERVICES} style="flex-wrap: wrap;" />
			</Popover>
		</div>

		{#if view === 'save'}
			<div class="clone-view clone-save">
				<Emoticon emotion="hello" alt="cobalt mascot waving hello" style="width: 141px; height: 152px;" />
				<div class="clone-omnibox">
					<div class="clone-input-row">
						<Input
							bind:value={link}
							Icon={LinkIcon}
							placeholder="paste the link here"
							aria-label="link input area"
							width="100%"
						/>
						{#if link}
							<div class="clone-input-actions">
								<button class="loaf-button clone-input-action" type="button" aria-label="clear link" onclick={() => (link = '')}>
									<ClearIcon aria-hidden="true" />
								</button>
								<button class="loaf-button clone-input-action" type="button" aria-label="download" onclick={startDownload}>
									<DownloadIcon aria-hidden="true" />
								</button>
							</div>
						{/if}
					</div>
					<div class="clone-action-row">
						<Switcher options={MODES} bind:selected={mode} aria-label="download mode" />
						<button class="loaf-button clone-paste" type="button" onclick={pasteFromClipboard}>
							<PasteIcon aria-hidden="true" />
							paste
						</button>
					</div>
				</div>
			</div>
			<p class="clone-terms">
				by continuing, you agree to
				<a href="#about/terms">terms and ethics of use</a>
			</p>
		{:else if view === 'remux'}
			<div class="clone-view clone-remux">
				<label class="clone-dropzone">
					<UploadIcon aria-hidden="true" />
					drag or select files
					<input
						type="file"
						multiple
						accept=".mp4,.webm,.mp3,.ogg,.opus,.wav,.m4a"
						hidden
						onchange={onRemuxChange}
					/>
				</label>
				<p class="loaf-subtext">supported formats: mp4, webm, mp3, ogg, opus, wav, m4a.</p>
				{#if remuxFiles.length > 0}
					<Tags tags={remuxFiles.map((name) => ({ name }))} />
				{/if}
				{#each [
					['what does remux do?', 'remux rewraps a file into a different container without re-encoding it. the streams stay exactly as they are, so quality never drops and the work finishes in seconds.'],
					['how does it work?', 'your browser reads the file, swaps the container, and hands the result back to you as a download. nothing leaves your device.'],
					['on-device processing', 'because remux runs locally, it works offline, supports private files, and never queues behind other users on a public instance.']
				] as [heading, body]}
					<section class="clone-info loaf-paragraph-text">
						<h3>{heading}</h3>
						<p>{body}</p>
					</section>
				{/each}
			</div>
		{:else if view === 'settings'}
			<div class="clone-view clone-settings">
				<header class="clone-settings-header">
					<h2>settings</h2>
					<span class="loaf-subtext">v11.7-9f7953c4</span>
				</header>
				<div class="clone-settings-body">
					<SubNav items={SETTINGS_ITEMS} currentPath={hash} label="settings sections" class="clone-settings-nav" />
					<div class="clone-settings-sections">
						{#if settingsSection === 'theme'}
							<section>
								<h3>theme</h3>
								<p class="loaf-subtext">auto follows your system appearance.</p>
								<Switcher options={THEME_OPTIONS} selected={theme} onChange={(value) => setTheme(value as 'auto' | 'light' | 'dark')} aria-label="theme" />
							</section>
						{:else if settingsSection === 'motion'}
							<section>
								<h3>reduced motion</h3>
								<p class="loaf-subtext">calms transitions and animations across the interface.</p>
								<Toggle bind:checked={reducedMotion} label="reduce motion" />
							</section>
						{:else if settingsSection === 'filename'}
							<section>
								<h3>filename template</h3>
								<p class="loaf-subtext">placeholders: title, platform, author, date.</p>
								<Input bind:value={filenameTemplate} aria-label="filename template" width="24rem" />
							</section>
						{:else if settingsSection === 'quality'}
							<section>
								<h3>video quality</h3>
								<p class="loaf-subtext">pick the maximum resolution cobalt keeps by default.</p>
								<Switcher options={QUALITY_OPTIONS} bind:selected={videoQuality} aria-label="video quality" />
							</section>
						{:else if settingsSection === 'instance'}
							<section>
								<h3>own instance</h3>
								<p class="loaf-subtext">route downloads through an instance you trust.</p>
								<Toggle bind:checked={useOwnInstance} label="use my instance" />
								<Input bind:value={instanceUrl} placeholder="https://instance.example" disabled={!useOwnInstance} aria-label="instance url" width="24rem" />
							</section>
						{:else if settingsSection === 'advanced'}
							<section>
								<h3>advanced mode</h3>
								<p class="loaf-subtext">exposes extra formats, codecs, and instance controls.</p>
								<Toggle bind:checked={advancedMode} label="advanced mode" />
							</section>
						{:else}
							<section>
								<h3>download history</h3>
								<p class="loaf-subtext">keeps a local log of what you saved, on this device only.</p>
								<Toggle bind:checked={rememberHistory} label="remember history" />
							</section>
						{/if}
					</div>
				</div>
			</div>
		{:else if view === 'donate'}
			<div class="clone-view clone-donate">
				<h1>support a safe and open internet</h1>
				<p class="loaf-subtext">cobalt is free and open source. donations keep the lights on.</p>
				<Switcher options={DONATE_METHODS} bind:selected={donateMethod} aria-label="donation method" />
				<div class="clone-amounts">
					{#each AMOUNTS as amount (amount.value)}
						<button
							class="loaf-button clone-amount"
							class:loaf-active={donateAmount === amount.value && !customAmount.trim()}
							type="button"
							onclick={() => {
								donateAmount = amount.value;
								customAmount = '';
							}}
						>
							${amount.value} <span class="loaf-subtext">{amount.note}</span>
						</button>
					{/each}
				</div>
				<div class="clone-custom-amount">
					<label for="clone-custom-amount">or another amount</label>
					<Input id="clone-custom-amount" bind:value={customAmount} placeholder="custom amount" width="10rem" inputMode="decimal" />
				</div>
				<button class="loaf-button loaf-primary" type="button" onclick={donate}>donate</button>
				<p class="loaf-subtext">
					cobalt is also built in public.
					<button class="loaf-button clone-share" type="button" onclick={shareLink}>
						<CopyIcon aria-hidden="true" />
						copy link
					</button>
				</p>
			</div>
		{:else if view === 'updates'}
			<div class="clone-view clone-updates">
				{#each UPDATES as entry (entry.version)}
					<article class="clone-update">
						<header class="clone-update-header">
							<Tags tags={[{ name: entry.version }]} />
							<span class="loaf-subtext">{entry.date}</span>
						</header>
						<div class="loaf-paragraph-text">
							<h1>{entry.title}</h1>
							{#each entry.sections as section (section.heading)}
								<h2>{section.heading}</h2>
								<p>{section.body}</p>
							{/each}
						</div>
					</article>
				{/each}
			</div>
		{:else}
			<div class="clone-view clone-about">
				<h2>about</h2>
				<SubNav items={ABOUT_ITEMS} currentPath={hash} label="about sections" class="clone-about-nav" />
				{#if aboutSection === 'whats-cobalt'}
					<section class="clone-prose loaf-paragraph-text">
						<h3>best way to save what you love</h3>
						<p>just paste the link and you're ready to rock!</p>
						<p>no ads, trackers, or paywalls. cobalt is built by volunteers and runs on donations.</p>
					</section>
				{:else if aboutSection === 'community'}
					<section class="clone-prose loaf-paragraph-text">
						<h3>community &amp; support</h3>
						<p>bugs, ideas, and kind words all belong in the same place: the project discussion board.</p>
						<p>if something breaks, paste the link again in a new tab. most issues are instances catching up.</p>
					</section>
				{:else if aboutSection === 'privacy'}
					<section class="clone-prose loaf-paragraph-text">
						<h3>privacy policy</h3>
						<p>cobalt does not collect personal data. links you paste stay in your browser unless you choose an instance that logs them.</p>
					</section>
				{:else if aboutSection === 'terms'}
					<section class="clone-prose loaf-paragraph-text">
						<h3>terms and ethics</h3>
						<p>save what you love, respect creators, and never re-upload someone else's work without permission.</p>
					</section>
				{:else}
					<section class="clone-prose loaf-paragraph-text">
						<h3>thanks &amp; licenses</h3>
						<p>cobalt is open source under the AGPL-3.0 license, and every contributor keeps their credit in the repo.</p>
					</section>
				{/if}
			</div>
		{/if}
	</div>

	<Toasts toaster={toaster} />
</div>

<style>
	.cobalt-clone-c {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		grid-template-columns: auto 1fr;
		background: var(--loaf-nav-bg);
		color: var(--loaf-text);
	}

	.clone-nav-group {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.clone-nav-spacer {
		flex: 1;
	}

	.clone-tab-wrap {
		position: relative;
		display: flex;
	}

	.clone-beta {
		position: absolute;
		top: 0.375rem;
		right: 0.375rem;
		font-size: 0.5rem;
		line-height: 1;
		color: var(--loaf-text-muted);
	}

	.clone-content {
		position: relative;
		display: flex;
		flex-direction: column;
		overflow: auto;
	}

	.clone-queue,
	.clone-services-button,
	.clone-paste,
	.clone-share {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.clone-queue {
		position: absolute;
		top: 0.75rem;
		left: 0.75rem;
	}

	.clone-queue-count {
		font-size: 0.75rem;
		color: var(--loaf-text-muted);
	}

	.clone-services {
		position: absolute;
		top: 0.75rem;
		left: 50%;
		translate: -50% 0;
		z-index: 10;
	}

	.clone-services-button {
		font-size: 0.8125rem;
	}

	/* save view */
	.clone-save {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 15px;
		padding: 12px;
	}

	.clone-omnibox {
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: min(640px, 100%);
	}

	.clone-input-row {
		position: relative;
	}

	.clone-input-actions {
		position: absolute;
		top: 50%;
		right: 0.5rem;
		translate: 0 -50%;
		display: flex;
		gap: 0.25rem;
	}

	.clone-input-action {
		padding: 0.25rem;
		border-radius: var(--loaf-radius-md);
	}

	.clone-action-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		width: 100%;
	}

	.cobalt-clone-c :global(button > svg) {
		width: 1.125em;
		height: 1.125em;
		flex-shrink: 0;
	}

	.clone-dropzone :global(svg) {
		width: 2rem;
		height: 2rem;
	}

	.clone-terms {
		position: absolute;
		bottom: 0.75rem;
		left: 50%;
		translate: -50% 0;
		margin: 0;
		font-size: 0.75rem;
		color: var(--loaf-text-muted);
	}

	/* remux view */
	.clone-remux {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 15px;
		padding: 12px;
	}

	.clone-dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: min(640px, 100%);
		padding: 3rem 1rem;
		border: 0.125rem dashed var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		color: var(--loaf-text-muted);
		cursor: pointer;
		transition: border-color 0.2s ease-out, color 0.2s ease-out;
	}

	.clone-dropzone:hover {
		border-color: var(--loaf-accent);
		color: var(--loaf-text);
	}

	.clone-info {
		width: min(640px, 100%);
	}

	.clone-info h3 {
		margin: 0 0 0.25rem;
	}

	/* settings view */
	.clone-settings {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 3rem 1.5rem 1.5rem;
	}

	.clone-settings-header {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
	}

	.clone-settings-header h2,
	.clone-about h2 {
		margin: 0;
	}

	.clone-settings-body {
		display: grid;
		grid-template-columns: 14rem 1fr;
		gap: 2rem;
		align-items: start;
	}


	.clone-settings-sections section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
	}

	.clone-settings-sections h3 {
		margin: 0;
	}

	/* donate view */
	.clone-donate {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 15px;
		padding: 12px;
	}

	.clone-donate h1 {
		margin: 0;
		font-size: 2rem;
		text-align: center;
		text-wrap: balance;
	}

	.clone-amounts {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		width: min(640px, 100%);
	}

	.clone-amount {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.clone-custom-amount {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		width: min(640px, 100%);
		align-items: flex-start;
	}

	/* updates view */
	.clone-updates {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2rem;
		padding: 3rem 1.5rem 1.5rem;
	}

	.clone-update {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.clone-update-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.clone-update h1 {
		margin: 0;
		font-size: 1.75rem;
	}

	.clone-update h2 {
		margin: 0.5rem 0 0;
		font-size: 1.125rem;
	}

	/* about view */
	.clone-about {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 3rem 1.5rem 1.5rem;
	}


	.clone-prose {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.clone-prose h3 {
		margin: 0;
	}

	/* one authored motion moment: views settle in with an exponential ease-out */
	@keyframes clone-view-in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	.clone-view {
		animation: clone-view-in 0.45s cubic-bezier(0.16, 1, 0.3, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.clone-view {
			animation: none;
		}
	}

	/* narrow viewports: the rail becomes a bottom bar and the column stacks */
	@media (max-width: 700px) {
		.cobalt-clone-c {
			grid-template-columns: 1fr;
			grid-template-rows: 1fr auto;
		}

		:global(.cobalt-clone-c nav.navbar) {
			order: 2;
			width: 100%;
			height: var(--loaf-navbar-height);
		}

		:global(.cobalt-clone-c nav.navbar .navbar-tabs) {
			flex-direction: row;
			align-items: center;
		}

		.clone-nav-group,
		.clone-tab-wrap {
			flex-direction: row;
		}

		.clone-settings-body {
			grid-template-columns: 1fr;
		}
	}
</style>
