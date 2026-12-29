<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import Link from '$components/misc/Link.svelte'
	import Navbar from '$components/nav/Navbar.svelte';
	import Basket from '$components/layout/Basket.svelte';
	import Loaf from '$components/layout/Loaf.svelte';
	import NavTab from '$components/nav/NavTab.svelte';
	import FlavorPickerButton from '$components/nav/FlavorPickerButton.svelte';
	import Input from '$components/inputs-and-buttons/Input.svelte';
	import Select from '$components/inputs-and-buttons/Selector.svelte';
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
	import QueueArrowIcon from '@iconify-svelte/hugeicons/arrow-down-01';
	import ServicesIcon from '@iconify-svelte/hugeicons/grid-view';
	import PasteIcon from '@iconify-svelte/hugeicons/clipboard-paste';
	import ClearIcon from '@iconify-svelte/hugeicons/cancel-01';
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import UploadIcon from '@iconify-svelte/hugeicons/upload-01';
	import CopyIcon from '@iconify-svelte/hugeicons/copy-link';
	import StarIcon from '@iconify-svelte/hugeicons/star';
	import TwitterIcon from '@iconify-svelte/hugeicons/twitter';
	import GithubIcon from '@iconify-svelte/hugeicons/github';
	import DiscordIcon from '@iconify-svelte/hugeicons/discord';
	import BlueskyIcon from '@iconify-svelte/hugeicons/bluesky';
	import QrIcon from '@iconify-svelte/hugeicons/qr-code';
	import ShareIcon from '@iconify-svelte/hugeicons/share-01';
	import EthereumIcon from '@iconify-svelte/hugeicons/ethereum';
	import BitcoinIcon from '@iconify-svelte/hugeicons/bitcoin';
	import LitecoinIcon from '@iconify-svelte/hugeicons/litecoin';
	import WalletIcon from '@iconify-svelte/hugeicons/wallet-01';
	import GiftIcon from '@iconify-svelte/hugeicons/gift';
	import GithubStars from '$components/nav/GithubStars.svelte';

	let { usePreviewFlavor = false }: { usePreviewFlavor?: boolean } = $props();

	type ViewId = 'save' | 'remux' | 'settings' | 'donate' | 'updates' | 'about';

	const VIEWS: ViewId[] = ['save', 'remux', 'settings', 'donate', 'updates', 'about'];
	const THEME_KEY = 'media-downloader-theme';
	const LIGHT_FLAVOR = 'skypiea';
	const DARK_FLAVOR = 'catppuccin mocha mauve';

	let view = $state<ViewId>('save');
	let servicesOpen = $state(false);
	let queueOpen = $state(false);
	let link = $state('');
	let mode = $state('auto');
	let theme = $state<'auto' | 'light' | 'dark'>('auto');
	let prefersDark = $state(false);
	let settingsSection = $state('appearance');
	let aboutSection = $state('whats-cobalt');
	let donateMethod = $state<'one-time' | 'recurring'>('one-time');
	let donateAmount = $state('$10');
	let customAmount = $state('');
	let remuxFiles = $state<string[]>([]);
	let reducedMotion = $state(false);
	let advancedMode = $state(false);
	let rememberHistory = $state(true);
	let filenameTemplate = $state('{title} [{platform}]');
	let videoQuality = $state('1080p');
	let useOwnInstance = $state(false);
	let instanceUrl = $state('');

	// appearance
	let autoLanguage = $state(true);
	let preferredLanguage = $state('en');
	// accessibility
	let reduceTransparency = $state(false);
	let autoOpenQueue = $state(true);
	// video
	let youtubeCodec = $state('h264 + aac');
	let youtubeContainer = $state('auto');
	let allowH265 = $state(false);
	let convertToGif = $state(false);
	// audio
	let audioFormat = $state('best');
	let audioBitrate = $state('320kb/s');
	let preferBetterQuality = $state(true);
	let dubLanguage = $state('original');
	let downloadOriginalSound = $state(false);
	// metadata
	let filenameStyle = $state('classic');
	let savingMethod = $state('ask');
	let subtitleLanguage = $state('none');
	let disableMetadata = $state(false);
	// local processing
	let localProcessing = $state<'disabled' | 'preferred' | 'forced'>('disabled');
	// instances
	let useAccessKey = $state(false);
	let accessKey = $state('');
	// privacy
	let alwaysTunnel = $state(false);
	let analyticsOptOut = $state(false);
	// advanced
	let nerdMode = $state(false);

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

	const LANGUAGE_OPTIONS = [
		{ label: 'english', value: 'en' },
		{ label: 'русский', value: 'ru' }
	];

	const VIDEO_QUALITY_OPTIONS = [
		{ label: '8k+', value: '8k+' },
		{ label: '4k', value: '4k' },
		{ label: '1440p', value: '1440p' },
		{ label: '1080p', value: '1080p' },
		{ label: '720p', value: '720p' },
		{ label: '480p', value: '480p' },
		{ label: '360p', value: '360p' },
		{ label: '240p', value: '240p' },
		{ label: '144p', value: '144p' }
	];

	const YOUTUBE_CODEC_OPTIONS = [
		{ label: 'h264 + aac', value: 'h264 + aac' },
		{ label: 'av1 + opus', value: 'av1 + opus' },
		{ label: 'vp9 + opus', value: 'vp9 + opus' }
	];

	const YOUTUBE_CONTAINER_OPTIONS = [
		{ label: 'auto', value: 'auto' },
		{ label: 'mp4', value: 'mp4' },
		{ label: 'webm', value: 'webm' },
		{ label: 'mkv', value: 'mkv' }
	];

	const AUDIO_FORMAT_OPTIONS = [
		{ label: 'best', value: 'best' },
		{ label: 'mp3', value: 'mp3' },
		{ label: 'ogg', value: 'ogg' },
		{ label: 'wav', value: 'wav' },
		{ label: 'opus', value: 'opus' }
	];

	const AUDIO_BITRATE_OPTIONS = [
		{ label: '320kb/s', value: '320kb/s' },
		{ label: '256kb/s', value: '256kb/s' },
		{ label: '128kb/s', value: '128kb/s' },
		{ label: '96kb/s', value: '96kb/s' },
		{ label: '64kb/s', value: '64kb/s' },
		{ label: '8kb/s', value: '8kb/s' }
	];

	const DUB_LANGUAGE_OPTIONS = [
		{ label: 'original', value: 'original' },
		{ label: 'English (en)', value: 'en' },
		{ label: 'español (es)', value: 'es' },
		{ label: 'português (pt)', value: 'pt' },
		{ label: 'français (fr)', value: 'fr' },
		{ label: 'русский (ru)', value: 'ru' },
		{ label: '中文 (zh)', value: 'zh' },
		{ label: '日本語 (ja)', value: 'ja' },
		{ label: 'Deutsch (de)', value: 'de' },
		{ label: '한국어 (ko)', value: 'ko' }
	];

	const SUBTITLE_LANGUAGE_OPTIONS = [
		{ label: 'none', value: 'none' },
		{ label: 'English (en)', value: 'en' },
		{ label: 'español (es)', value: 'es' },
		{ label: 'português (pt)', value: 'pt' },
		{ label: 'français (fr)', value: 'fr' },
		{ label: 'русский (ru)', value: 'ru' },
		{ label: '中文 (zh)', value: 'zh' },
		{ label: '日本語 (ja)', value: 'ja' }
	];

	const FILENAME_STYLE_OPTIONS = [
		{ label: 'classic', value: 'classic' },
		{ label: 'basic', value: 'basic' },
		{ label: 'pretty', value: 'pretty' },
		{ label: 'nerdy', value: 'nerdy' }
	];

	const SAVING_METHOD_OPTIONS = [
		{ label: 'ask', value: 'ask' },
		{ label: 'download', value: 'download' },
		{ label: 'share', value: 'share' },
		{ label: 'copy', value: 'copy' }
	];

	const LOCAL_PROCESSING_OPTIONS = [
		{ label: 'disabled', value: 'disabled' },
		{ label: 'preferred', value: 'preferred' },
		{ label: 'forced', value: 'forced' }
	];

	const FILENAME_PREVIEWS: Record<string, { video: string; audio: string }> = {
		classic: { video: 'Video Title - Video Author (1080p, h264).mp4', audio: 'Audio Title - Audio Author.mp3' },
		basic: { video: 'Video Title.mp4', audio: 'Audio Title.mp3' },
		pretty: { video: 'Video Title [1080p].mp4', audio: 'Audio Title.mp3' },
		nerdy: { video: 'Video Title - Video Author [1080p, h264, aac].mp4', audio: 'Audio Title - Audio Author [320kbps].mp3' }
	};

	const DONATION_TYPES = [
		{ id: 'one-time' as const, title: 'one-time donation', subtitle: 'via stripe' },
		{ id: 'recurring' as const, title: 'recurring donation', subtitle: 'via liberapay' }
	];

	const DONATION_AMOUNTS = [
		{ amount: '$5', note: 'cup of coffee' },
		{ amount: '$10', note: 'full size pizza' },
		{ amount: '$15', note: 'full lunch' },
		{ amount: '$30', note: 'lunch for two' },
		{ amount: '$50', note: '10kg of cat food' },
		{ amount: '$100', note: 'one year of domains' },
		{ amount: '$200', note: 'air fryer' },
		{ amount: '$500', note: 'fancy office chair' },
		{ amount: '$1,599', note: 'base macbook pro' },
		{ amount: '$4,900', note: '10,000 apples' },
		{ amount: '$7,398', note: 'maxed out macbook pro' },
		{ amount: '$8,629', note: 'a small plot of land' },
		{ amount: '$9,433', note: 'luxury hot tub' }
	];

	const CRYPTO_WALLETS = [
		{ name: 'ethereum', address: '0xDA47A671B2411468E8320916C3e57D2F60FE7197', Icon: EthereumIcon },
		{ name: 'monero', address: '463y93PsQDTYGVPAHUNcjiYDsxWjn7bL2FS9GYXjetEH5XEoNKB7kCHHQXsuoebbSv8RqGspo61pxhMQQrudDky2AfTGbs3', Icon: WalletIcon },
		{ name: 'solana', address: 'BWPQpPvSyfauUm1BwmV55qE1vJT56Pc6qHrNFzCmtmFJ', Icon: WalletIcon },
		{ name: 'litecoin', address: 'ltc1qfdemqtfsj7pgnfmtv7n5agtrh0yzwk2pzgr96y', Icon: LitecoinIcon },
		{ name: 'bitcoin', address: 'bc1qeqd27qknt3fwvuzpvv2ne730klggggwcqm43yq', Icon: BitcoinIcon },
		{ name: 'ton', address: 'UQBosUGIkvZcV8k02bdm-lRFLXrlr1A_sdO1FnXhAsUOLx1S', Icon: WalletIcon },
		{ name: 'boosty', address: 'boosty.to/wukko/donate', Icon: GiftIcon, link: true }
	];

	const COMMUNITY_CARDS = [
		{ name: 'github', description: "check out cobalt's source code, contribute changes, or report issues", color: '#8842cd', Icon: GithubIcon, href: 'https://github.com/imputnet/cobalt' },
		{ name: 'discord', description: 'chat with the community and developers about cobalt or ask for help', color: '#5865f2', Icon: DiscordIcon, href: 'https://discord.gg/cobalt' },
		{ name: 'twitter', description: "follow cobalt's updates and development on your twitter timeline", color: '#1da1f2', Icon: TwitterIcon, href: 'https://twitter.com/cobalt.tools' },
		{ name: 'bluesky', description: "follow cobalt's updates and development on your bluesky feed", color: '#0a78ff', Icon: BlueskyIcon, href: 'https://bsky.app/profile/cobalt.tools' }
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
		{ label: 'appearance', href: '#settings/appearance' },
		{ label: 'accessibility', href: '#settings/accessibility' },
		{ label: 'video', href: '#settings/video' },
		{ label: 'audio', href: '#settings/audio' },
		{ label: 'metadata', href: '#settings/metadata' },
		{ label: 'local processing', href: '#settings/local' },
		{ label: 'instances', href: '#settings/instances' },
		{ label: 'privacy', href: '#settings/privacy' },
		{ label: 'advanced', href: '#settings/advanced' }
	];

	const ABOUT_ITEMS: SectionLink[] = [
		{ label: "what's cobalt?", href: '#about/whats-cobalt' },
		{ label: 'community & support', href: '#about/community' },
		{ label: 'privacy policy', href: '#about/privacy' },
		{ label: 'terms and ethics', href: '#about/terms' },
		{ label: 'thanks & licenses', href: '#about/licenses' }
	];

	const SETTING_SECTION_IDS = ['appearance', 'accessibility', 'video', 'audio', 'metadata', 'local', 'instances', 'privacy', 'advanced'];
	const ABOUT_SECTION_IDS = ['whats-cobalt', 'community', 'privacy', 'terms', 'licenses'];

	let previousFlavor = '';

	const activeFlavor = $derived(
		theme === 'dark' || (theme === 'auto' && prefersDark)
			? DARK_FLAVOR
			: LIGHT_FLAVOR
	);

	function applyThemeFlavor(): void {
		flavor.set(activeFlavor);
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
		if (view === 'settings') settingsSection = sub && SETTING_SECTION_IDS.includes(sub) ? sub : 'appearance';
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

	async function copyToClipboard(text: string, message: string): Promise<void> {
		try {
			await navigator.clipboard.writeText(text);
			toaster.show(message, { type: 'success' });
		} catch {
			toaster.show('clipboard unavailable in this browser', { type: 'error' });
		}
	}

	function shareLink(): void {
		copyToClipboard('https://cobalt.tools', 'link copied');
	}

	function donate(): void {
		const amount = customAmount.trim() ? `$${customAmount.trim()}` : donateAmount;
		toaster.show(`thanks! ${donateMethod} donation of ${amount} (demo)`, { type: 'success' });
	}

	function onRemuxChange(event: Event): void {
		remuxFiles = [...(event.currentTarget as HTMLInputElement).files ?? []].map((file) => file.name);
	}

	onMount(() => {
		const onHash = (): void => applyHash();
		applyHash();
		window.addEventListener('hashchange', onHash);
		if (usePreviewFlavor) return () => window.removeEventListener('hashchange', onHash);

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
		prefersDark = media.matches;
		const onMedia = (): void => {
			prefersDark = media.matches;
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

<div class="media-downloader">
       	<Navbar test ariaLabel="tabs panel" position="left">
			<NavTab Icon={SaveIcon} href="#save" label="save" active={view === 'save'} />
			<span class="downloader-tab-wrap">
				<NavTab Icon={RemuxIcon} href="#remux" label="remux" active={view === 'remux'} />
			</span>

			<NavTab Icon={SettingsIcon} href="#settings" label="settings" active={view === 'settings'} />
			<NavTab Icon={DonateIcon} href="#donate" label="donate" active={view === 'donate'} />
			<NavTab Icon={UpdatesIcon} href="#updates" label="updates" active={view === 'updates'} />
			<NavTab Icon={AboutIcon} href="#about" label="about" active={view === 'about'} />
	</Navbar>




	<div class="downloader-content">
		<div class="downloader-queue">
			<FlavorPickerButton
				Icon={QueueArrowIcon}
				aria-label="processing queue"
				aria-controls="downloader-queue__popover"
				aria-expanded={queueOpen}
				onclick={() => (queueOpen = !queueOpen)}
			/>
			<Popover
				id="downloader-queue"
				expanded={queueOpen}
				onDismiss={() => (queueOpen = false)}
				title="processing queue"
				style=" left: 0; transform-origin: top left; width: max-content; max-width: min(18rem, calc(100vw - 2rem));"
			>
				<div class="downloader-queue-empty">
					<Emoticon emotion="confused" alt="unamused emoticon shrugging at an empty demo queue" size="small" />
					<p class="loaf-subtext">nothing in the queue — this is a demo</p>
				</div>
			</Popover>
		</div>

		<div class="downloader-services">
			<button
				class="loaf-button downloader-services-button"
				type="button"
				aria-controls="downloader-services__popover"
				aria-expanded={servicesOpen}
				onclick={() => (servicesOpen = !servicesOpen)}
			>
				<ServicesIcon aria-hidden="true" />
				show supported services
			</button>
			<Popover
				id="downloader-services"
				expanded={servicesOpen}
				onDismiss={() => (servicesOpen = false)}
				title="supported services"
				style="position: absolute; top: 2.75rem; left: 50%; translate: -50% 0; transform-origin: top center; width: max-content; max-width: min(20rem, calc(100vw - 2rem)); max-height: none;"
			>
				<Tags tags={SERVICES} style="flex-wrap: wrap;" />
			</Popover>
		</div>

		{#if view === 'save'}
			<div class="downloader-view downloader-save">
				<Emoticon emotion="hello" alt="cobalt mascot waving hello" style="width: 141px; height: 152px;" />
				<div class="downloader-omnibox">
					<div class="downloader-input-row">
						<Input
							bind:value={link}
							Icon={LinkIcon}
							placeholder="paste the link here"
							aria-label="link input area"
							width="100%"
						/>
						{#if link}
							<div class="downloader-input-actions">
								<button class="loaf-button downloader-input-action" type="button" aria-label="clear link" onclick={() => (link = '')}>
									<ClearIcon aria-hidden="true" />
								</button>
								<button class="loaf-button downloader-input-action" type="button" aria-label="download" onclick={startDownload}>
									<DownloadIcon aria-hidden="true" />
								</button>
							</div>
						{/if}
					</div>

					<div class="downloader-action-row">
						<Switcher options={MODES} bind:selected={mode} aria-label="download mode" />
						<button class="loaf-button downloader-paste" type="button" onclick={pasteFromClipboard}>
							<PasteIcon aria-hidden="true" />
							paste
						</button>
					</div>
				</div>
			</div>
			<p class="downloader-terms">
			    note: this is just a demo to show loafkit's capabilities! please support the devs of cobalt at <Link href="https://cobalt.tools">cobalt.tools</Link>
			</p>
		{:else if view === 'remux'}
			<div class="downloader-view downloader-remux">
				<label class="downloader-dropzone">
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
					<section class="downloader-info loaf-paragraph-text">
						<h3>{heading}</h3>
						<p>{body}</p>
					</section>
				{/each}
			</div>
		{:else if view === 'settings'}
			<div class="downloader-view downloader-settings">
				<header class="downloader-settings-header">
					<h2>settings</h2>
					<span class="loaf-subtext">v11.7-9f7953c4</span>
				</header>
				<div class="downloader-settings-body">
					<SubNav items={SETTINGS_ITEMS} currentPath={hash} label="settings sections" class="downloader-settings-nav" />
					<div class="downloader-settings-sections">
						{#if settingsSection === 'appearance'}
							<section class="downloader-settings-card">
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">theme</span>
										<span class="downloader-setting-description">auto theme switches between light and dark themes depending on your device's display mode.</span>
									</div>
									<div class="downloader-setting-control">
										{#if usePreviewFlavor}
											<span class="loaf-subtext">uses the flavor you picked outside the example.</span>
										{:else}
											<Switcher options={THEME_OPTIONS} selected={theme} onChange={(value) => setTheme(value as 'auto' | 'light' | 'dark')} aria-label="theme" />
										{/if}
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">language</span>
										<span class="downloader-setting-description">cobalt will use your browser's default language if translation is available. if not, english will be used instead.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={autoLanguage} label="automatic selection" />
									</div>
								</div>
								{#if !autoLanguage}
									<div class="downloader-setting-row">
										<div class="downloader-setting-info">
											<span class="downloader-setting-title">preferred language</span>
											<span class="downloader-setting-description">this language will be used when automatic selection is disabled. any text that isn't translated will be displayed in english.</span>
										</div>
										<div class="downloader-setting-control">
											<Select options={LANGUAGE_OPTIONS} bind:selected={preferredLanguage} aria-label="preferred language" fullWidth={false} />
										</div>
									</div>
								{/if}
								<p class="downloader-setting-note">some languages use community-sourced translations, they may be inaccurate or incomplete.</p>
							</section>
						{:else if settingsSection === 'accessibility'}
							<section class="downloader-settings-card">
								<h3 class="downloader-settings-group-title">visual</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">reduce motion</span>
										<span class="downloader-setting-description">animations and transitions will be disabled whenever possible.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={reducedMotion} />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">reduce visual transparency</span>
										<span class="downloader-setting-description">transparency of surfaces will be reduced and all blur effects will be disabled. may also improve ui performance on less powerful devices.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={reduceTransparency} />
									</div>
								</div>
								<h3 class="downloader-settings-group-title">behavior</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">don't open the queue automatically</span>
										<span class="downloader-setting-description">the processing queue will not be opened automatically whenever a new item is added to it. progress will still be displayed and you will still be able to open it manually.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={autoOpenQueue} />
									</div>
								</div>
							</section>
						{:else if settingsSection === 'video'}
							<section class="downloader-settings-card">
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">video quality</span>
										<span class="downloader-setting-description">if preferred video quality isn't available, next best is picked instead.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={VIDEO_QUALITY_OPTIONS} bind:selected={videoQuality} aria-label="video quality" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">preferred youtube video codec</span>
										<span class="downloader-setting-description">h264: best compatibility, average quality. max quality is 1080p. av1: best quality and efficiency. supports 8k &amp; HDR. vp9: same quality as av1, but file is ~2x bigger. supports 4k &amp; HDR.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={YOUTUBE_CODEC_OPTIONS} bind:selected={youtubeCodec} aria-label="preferred youtube video codec" />
									</div>
								</div>
								<p class="downloader-setting-note">av1 and vp9 aren't widely supported, you might have to use additional software to play/edit them. cobalt picks next best codec if preferred one isn't available.</p>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">youtube file container</span>
										<span class="downloader-setting-description">when "auto" is selected, cobalt will pick the best container automatically depending on selected codec: mp4 for h264; webm for vp9/av1.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={YOUTUBE_CONTAINER_OPTIONS} bind:selected={youtubeContainer} aria-label="youtube file container" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">high efficiency video codec</span>
										<span class="downloader-setting-description">allows downloading videos from platforms like tiktok in higher quality at cost of compatibility.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={allowH265} label="allow h265 for videos" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">twitter/x</span>
										<span class="downloader-setting-description">GIF conversion is inefficient, converted file may be obnoxiously big and low quality.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={convertToGif} label="convert looping videos to GIF" />
									</div>
								</div>
							</section>
						{:else if settingsSection === 'audio'}
							<section class="downloader-settings-card">
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">audio format</span>
										<span class="downloader-setting-description">all formats but "best" are converted from the source format, there will be some quality loss. when "best" format is selected, the audio is kept in its original format whenever possible.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={AUDIO_FORMAT_OPTIONS} bind:selected={audioFormat} aria-label="audio format" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">audio bitrate</span>
										<span class="downloader-setting-description">bitrate is applied only when converting audio to a lossy format. cobalt can't improve the source audio quality, so choosing a bitrate over 128kbps may inflate the file size with no audible difference.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={AUDIO_BITRATE_OPTIONS} bind:selected={audioBitrate} aria-label="audio bitrate" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">youtube audio quality</span>
										<span class="downloader-setting-description">cobalt will try to pick highest quality audio in audio mode. it may not be available depending on youtube's response, current traffic, and server status.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={preferBetterQuality} label="prefer better quality" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">youtube audio track</span>
										<span class="downloader-setting-description">cobalt will use a dubbed audio track for selected language if it's available. if not, original will be used instead.</span>
									</div>
									<div class="downloader-setting-control">
										<Select options={DUB_LANGUAGE_OPTIONS} bind:selected={dubLanguage} label="preferred dub language" aria-label="preferred dub language" searchable fullWidth={false} />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">tiktok</span>
										<span class="downloader-setting-description">cobalt will download the sound from the video without any changes by the post's author.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={downloadOriginalSound} label="download original sound" />
									</div>
								</div>
							</section>
						{:else if settingsSection === 'metadata'}
							<section class="downloader-settings-card">
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">filename style</span>
										<span class="downloader-setting-description">filename style will only be used for files tunneled by cobalt. some services don't support filename styles other than classic.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={FILENAME_STYLE_OPTIONS} bind:selected={filenameStyle} aria-label="filename style" />
									</div>
								</div>
								<div class="downloader-filename-preview">
									<span class="loaf-subtext">{FILENAME_PREVIEWS[filenameStyle].video}</span>
									<span class="loaf-subtext">{FILENAME_PREVIEWS[filenameStyle].audio}</span>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">saving method</span>
										<span class="downloader-setting-description">preferred way of saving the file or link from cobalt. if preferred method is unavailable or something goes wrong, cobalt will ask you what to do next.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={SAVING_METHOD_OPTIONS} bind:selected={savingMethod} aria-label="saving method" />
									</div>
								</div>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">subtitles</span>
										<span class="downloader-setting-description">cobalt will add subtitles to the downloaded file in the preferred language if they're available.</span>
									</div>
									<div class="downloader-setting-control">
										<span class="downloader-setting-label">preferred subtitle language</span>
										<Select options={SUBTITLE_LANGUAGE_OPTIONS} bind:selected={subtitleLanguage} aria-label="preferred subtitle language" fullWidth={false} />
									</div>
								</div>
								<p class="downloader-setting-note">some services don't have a language selection, and if that's the case, cobalt will add the only available subtitle track if you have any language selected.</p>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">file metadata</span>
										<span class="downloader-setting-description">title, artist, and other info will not be added to the file.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={disableMetadata} label="disable file metadata" />
									</div>
								</div>
							</section>
						{:else if settingsSection === 'local'}
							<section class="downloader-settings-card">
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">local media processing <span class="downloader-beta-badge">BETA</span></span>
										<span class="downloader-setting-description">when downloading media, remuxing and transcoding will be done on-device instead of the cloud. you'll see detailed progress in the processing queue.</span>
									</div>
									<div class="downloader-setting-control">
										<Switcher options={LOCAL_PROCESSING_OPTIONS} bind:selected={localProcessing} aria-label="local media processing" />
									</div>
								</div>
								<p class="downloader-setting-note">disabled: local processing will not be used. preferred: media that requires extra processing will be downloaded through the processing queue, but the rest will be downloaded by your browser's download manager. forced: all media will always be proxied and downloaded through the processing queue.</p>
								<p class="downloader-setting-note">exclusive on-device features are not affected by this setting, they always run locally.</p>
							</section>
						{:else if settingsSection === 'instances'}
							<section class="downloader-settings-card">
								<h3 class="downloader-settings-group-title">community instances</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">use a custom processing server</span>
										<span class="downloader-setting-description">cobalt will use a custom processing instance if you choose to. even though cobalt has some security measures in place, we are not responsible for any damages done via a community instance, as we have no control over them.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={useOwnInstance} />
									</div>
								</div>
								{#if useOwnInstance}
									<div class="downloader-setting-row">
										<div class="downloader-setting-info">
											<span class="downloader-setting-title">instance url</span>
											<span class="downloader-setting-description">please be mindful of what instances you use and make sure they're hosted by people you trust.</span>
										</div>
										<div class="downloader-setting-control">
											<Input bind:value={instanceUrl} placeholder="https://instance.example" aria-label="instance url" width="16rem" />
										</div>
									</div>
								{/if}
								<h3 class="downloader-settings-group-title">instance access key</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">use an instance access key</span>
										<span class="downloader-setting-description">cobalt will use this key to make requests to the processing instance instead of other authentication methods. make sure the instance supports api keys!</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={useAccessKey} />
									</div>
								</div>
								{#if useAccessKey}
									<div class="downloader-setting-row">
										<div class="downloader-setting-info">
											<span class="downloader-setting-title">access key</span>
										</div>
										<div class="downloader-setting-control">
											<Input bind:value={accessKey} placeholder="your access key" aria-label="instance access key" width="16rem" />
										</div>
									</div>
								{/if}
							</section>
						{:else if settingsSection === 'privacy'}
							<section class="downloader-settings-card">
								<h3 class="downloader-settings-group-title">tunneling</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">always tunnel files</span>
										<span class="downloader-setting-description">cobalt will hide your ip address, browser info, and bypass local network restrictions. when enabled, files will also have readable filenames that otherwise would be gibberish.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={alwaysTunnel} />
									</div>
								</div>
								<h3 class="downloader-settings-group-title">anonymous traffic analytics</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">don't contribute to analytics</span>
										<span class="downloader-setting-description">anonymous traffic analytics are needed to get an approximate number of active cobalt users. no identifiable information about you is ever stored. all processed data is anonymized and aggregated.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={analyticsOptOut} />
									</div>
								</div>
								<p class="downloader-setting-note">we use a self-hosted plausible instance that doesn't use cookies and is fully compliant with GDPR, CCPA, and PECR.</p>
							</section>
						{:else}
							<section class="downloader-settings-card">
								<h3 class="downloader-settings-group-title">debug</h3>
								<div class="downloader-setting-row">
									<div class="downloader-setting-info">
										<span class="downloader-setting-title">enable features for nerds</span>
										<span class="downloader-setting-description">gives you easy access to app info that can be useful for debugging. enabling this does not affect functionality of cobalt in any way.</span>
									</div>
									<div class="downloader-setting-control">
										<Toggle bind:checked={nerdMode} />
									</div>
								</div>
								<h3 class="downloader-settings-group-title">settings data</h3>
								<div class="downloader-setting-actions">
									<button class="loaf-button" type="button" onclick={() => copyToClipboard('settings data (demo)', 'settings data copied (demo)')}>
										<ShareIcon aria-hidden="true" />
										import
									</button>
									<button class="loaf-button" type="button" onclick={() => toaster.show('local storage opened (demo)', { type: 'blank' })}>
										<WalletIcon aria-hidden="true" />
										local storage
									</button>
									<button class="loaf-button" type="button" onclick={() => toaster.show('cache cleared (demo)', { type: 'success' })}>
										<ClearIcon aria-hidden="true" />
										clear cache
									</button>
								</div>
							</section>
						{/if}
					</div>
				</div>
			</div>
		{:else if view === 'donate'}
			<div class="downloader-view downloader-donate">
				<header class="downloader-donate-banner">
					<div class="downloader-donate-banner-left">
						<div class="downloader-donate-title">Support a safe and open Internet</div>
						<div class="downloader-donate-subtitle">NOTE: this is only a demo! Please support cobalt at their <Link href="https://cobalt.tools">official site</Link></div>
					</div>
					<div class="downloader-donate-banner-right" aria-hidden="true">
						<Emoticon emotion="hello" alt="" size="small" />
					</div>
				</header>

				<section class="downloader-donate-options">
					<div class="downloader-donate-card">
						<div class="downloader-donate-types" role="tablist" aria-orientation="horizontal">
							{#each DONATION_TYPES as type (type.id)}
								<button
									class="downloader-donate-type"
									class:downloader-donate-type-selected={donateMethod === type.id}
									role="tab"
									aria-selected={donateMethod === type.id}
									type="button"
									onclick={() => (donateMethod = type.id)}
								>
									<span class="downloader-donate-type-text">
										<span class="downloader-donate-card-title">{type.title}</span>
										<span class="downloader-donate-card-subtitle">{type.subtitle}</span>
									</span>
								</button>
							{/each}
						</div>
						<div class="downloader-donate-amounts-scroll">
							<div class="downloader-donate-amounts">
								{#each DONATION_AMOUNTS as amount (amount.amount)}
									<button
										class="downloader-donate-amount"
										class:downloader-donate-amount-selected={donateAmount === amount.amount && !customAmount.trim()}
										type="button"
										onclick={() => {
											donateAmount = amount.amount;
											customAmount = '';
										}}
									>
										<span class="downloader-donate-card-title">{amount.amount}</span>
										<span class="downloader-donate-card-subtitle">{amount.note}</span>
									</button>
								{/each}
							</div>
						</div>
						<div class="downloader-donate-custom">
							<input
								class="downloader-donate-custom-input"
								type="number"
								min="2"
								max="10000"
								step=".01"
								bind:value={customAmount}
								placeholder="custom amount (from $2)"
								aria-label="custom donation amount"
							/>
							<button class="downloader-donate-custom-submit" type="button" aria-label="donate custom amount" onclick={donate}>
								<DonateIcon aria-hidden="true" />
							</button>
						</div>
					</div>

					<div class="downloader-donate-card">
						<div class="downloader-donate-share-header">
							<ShareIcon class="downloader-donate-share-icon" width="25" aria-hidden="true" />
							<span class="downloader-donate-card-title">share cobalt with a friend</span>
						</div>
						<div class="downloader-donate-share-body">

							<div class="downloader-donate-actions">
								<button class="downloader-donate-action" type="button" onclick={shareLink}>
									<CopyIcon aria-hidden="true" />
									copy
								</button>
								<GithubStars repository="imputnet/cobalt" />
								<button class="downloader-donate-action" type="button" onclick={() => copyToClipboard('https://twitter.com/cobalt.tools', 'twitter link copied (demo)')}>
									<TwitterIcon aria-hidden="true" />
									follow
								</button>
							</div>
						</div>
						<div class="downloader-donate-card-subtitle">cobalt.tools</div>
					</div>
				</section>

				<section class="downloader-donate-motivation loaf-paragraph-text">
					<p>cobalt helps producers, educators, video makers, and many others to do what they love. it's a different kind of service that is made with love, not for profit.</p>
					<p>we believe that the internet doesn't have to be scary, which is why cobalt will never have ads or other kinds of malicious content. it's a promise that we firmly stand by. everything we do is built with privacy, accessibility, and ease of use in mind, making cobalt available for everyone.</p>
					<p>if you found cobalt useful, please consider supporting our work! you can help us by making a donation or sharing cobalt with a friend. every donation is highly appreciated and helps us keep working on cobalt and other projects.</p>
				</section>

				<section class="downloader-donate-crypto">
					<h3>alternative ways to donate</h3>
					<div class="downloader-donate-wallets">
						{#each CRYPTO_WALLETS as wallet (wallet.name)}
							<button
								class="downloader-donate-wallet"
								type="button"
								aria-label="{wallet.name}. crypto wallet address. press to copy."
								onclick={() => copyToClipboard(wallet.address, `${wallet.name} address copied`)}
							>
								<span class="downloader-donate-wallet-icon"><wallet.Icon aria-hidden="true" /></span>
								<span class="downloader-donate-wallet-text">
									<span class="downloader-donate-wallet-name">{wallet.name}</span>
									<span class="downloader-donate-wallet-address">{wallet.address}</span>
								</span>
							</button>
						{/each}
					</div>
				</section>
			</div>
		{:else if view === 'updates'}
			<div class="downloader-view downloader-updates">
				<iframe
					class="downloader-updates-frame"
					src="/updates/?embed=1"
					title="loafkit updates"
				></iframe>
			</div>
		{:else}
			<div class="downloader-view downloader-about">
				<h2>about</h2>
				<SubNav items={ABOUT_ITEMS} currentPath={hash} label="about sections" class="downloader-about-nav" />
				{#if aboutSection === 'whats-cobalt'}
					<div class="downloader-prose loaf-paragraph-text">
						<section>
							<h3>best way to save what you love</h3>
							<p>cobalt helps you save anything from your favorite websites: video, audio, photos or gifs. just paste the link and you're ready to rock!</p>
							<p>no ads, trackers, paywalls, or other nonsense. just a convenient web app that works anywhere, whenever you need it.</p>
						</section>
						<section>
							<h3>motivation</h3>
							<p>cobalt was created for public benefit, to protect people from ads and malware pushed by alternative downloaders. we believe that the best software is safe, open, and accessible. all imput project follow these basic principles.</p>
						</section>
						<section>
							<h3>leading privacy &amp; efficiency</h3>
							<p>all requests to the backend are anonymous and all information about potential file tunnels is encrypted. we have a strict zero log policy and don't store or track <em>anything</em> about individual people.</p>
							<p>if a request requires additional processing, such as remuxing or transcoding, cobalt processes media directly on your device. this ensures best efficiency and privacy.</p>
							<p>if your device doesn't support local processing, then server-based live processing is used instead. in this scenario, processed media is streamed directly to client, without ever being stored on server's disk.</p>
							<p>you can enable forced tunneling to boost privacy even further. when enabled, cobalt will tunnel all downloaded files, not just those that require it. no one will know where you download something from, even your network provider. all they'll see is that you're using a cobalt instance.</p>
						</section>
						<section>
							<h3>open community</h3>
							<p>cobalt is used by countless artists, educators, and content creators to do what they love. we're always on the line with our community and work together to make cobalt even more useful. feel free to join the conversation!</p>
							<p>we believe that the future of the internet is open, which is why cobalt is source first and easily self-hostable.</p>
							<p>if your friend hosts a processing instance, just ask them for a domain and add it in instance settings.</p>
							<p>you can check the source code and contribute on github at any time. we welcome all contributions and suggestions!</p>
						</section>
					</div>
				{:else if aboutSection === 'community'}
					<div class="downloader-about-community">
						<div class="downloader-about-cards">
							{#each COMMUNITY_CARDS as card (card.name)}
								<a class="downloader-about-card" href={card.href} target="_blank" rel="noopener noreferrer">
									<span class="downloader-about-card-header">
										<span class="downloader-about-card-icon" style:background-color={card.color} style:box-shadow={`0 0 90px 10px ${card.color}40`}>
											<card.Icon aria-hidden="true" />
										</span>
										<span class="downloader-donate-card-title">{card.name}</span>
									</span>
									<span class="downloader-about-card-description">{card.description}</span>
								</a>
							{/each}
						</div>
						<p class="loaf-subtext downloader-about-note">if you want to report a bug or some other recurring issue, please do it on github. use discord for any other questions. describe the issue properly in #cobalt-support or else no one will be able help you. all support is best effort and not guaranteed, a reply might take some time.</p>
					</div>
				{:else if aboutSection === 'privacy'}
					<div class="downloader-prose loaf-paragraph-text">
						<section>
							<h3>general terms</h3>
							<p>cobalt's privacy policy is simple: we don't collect or store anything about you. what you do is solely your business, not ours or anyone else's.</p>
							<p>these terms are applicable only when using the official cobalt instance. in other cases, you may need to contact the instance hoster for accurate info.</p>
						</section>
						<section>
							<h3>local processing</h3>
							<p>tools that use on-device processing work offline, locally, and never send any processed data anywhere. they are explicitly marked as such whenever applicable.</p>
						</section>
						<section>
							<h3>saving</h3>
							<p>when using saving functionality, cobalt may need to proxy or remux/transcode files. if that's the case, then a temporary tunnel is created for this purpose and minimal required information about the media is stored for 90 seconds.</p>
							<p>on an unmodified &amp; official cobalt instance, <strong>all tunnel data is encrypted with a key that only the end user has access to</strong>.</p>
							<p>encrypted tunnel data may include:</p>
							<ul>
								<li>origin service's name.</li>
								<li>original URLs for media files.</li>
								<li>internal arguments needed to differentiate between types of processing.</li>
								<li>minimal file metadata (generated filename, title, author, creation year, copyright info).</li>
								<li>minimal information about the original request that may be used in case of an URL failure during the tunnelling process.</li>
							</ul>
							<p>this data is irreversibly purged from server's RAM after 90 seconds. no one has access to cached tunnel data, even instance owners, as long as cobalt's source code is not modified.</p>
							<p>media data from tunnels is never stored/cached anywhere. everything is processed live, even during remuxing and transcoding. cobalt tunnels function like an anonymous proxy.</p>
							<p>if your device supports local processing, then encrypted tunnel info includes way less info, because it's returned to client instead.</p>
						</section>
						<section>
							<h3>encryption</h3>
							<p>temporarily stored tunnel data is encrypted using the AES-256 standard. decryption keys are only included in the access link and never logged/cached/stored anywhere. only the end user has access to the link &amp; encryption keys. keys are generated uniquely for each requested tunnel.</p>
						</section>
						<section>
							<h3>anonymous traffic analytics</h3>
							<p>we use plausible to get an approximate number of active cobalt users, fully anonymously. no identifiable information about you or your requests is ever stored. all data is anonymized and aggregated. we self-host and manage the plausible instance that cobalt uses.</p>
							<p>plausible doesn't use cookies and is fully compliant with GDPR, CCPA, and PECR.</p>
							<p>if you wish to opt out of anonymous analytics, you can do it in privacy settings. if you opt out, the plausible script will not be loaded at all.</p>
						</section>
						<section>
							<h3>web privacy &amp; security</h3>
							<p>we use cloudflare services for:</p>
							<ul>
								<li>ddos &amp; abuse protection.</li>
								<li>bot protection (cloudflare turnstile).</li>
								<li>hosting &amp; deploying the statically rendered web app (cloudflare workers).</li>
							</ul>
							<p>all of these are required to provide the best experience for everyone. cloudflare is the most private &amp; reliable provider for all mentioned solutions that we know of.</p>
							<p>cloudflare is fully compliant with GDPR and HIPAA.</p>
						</section>
					</div>
				{:else if aboutSection === 'terms'}
					<div class="downloader-prose loaf-paragraph-text">
						<section>
							<h3>general terms</h3>
							<p>these terms are applicable only when using the official cobalt instance. in other cases, you may need to contact the instance hoster for accurate info.</p>
						</section>
						<section>
							<h3>saving</h3>
							<p>saving functionality simplifies downloading content from the internet and we take zero liability for what the saved content is used for.</p>
							<p>processing servers operate like advanced proxies and don't ever write any requested content to disk. everything is handled in RAM and permanently purged once the tunnel is completed. we have no downloading logs and cannot identify anyone.</p>
							<p>you can learn more about how tunnels work in privacy policy.</p>
						</section>
						<section>
							<h3>user responsibilities</h3>
							<p>you (end user) are responsible for what you do with our tools, how you use and distribute resulting content. please be mindful when using content of others and always credit original creators. make sure you don't violate any terms or licenses.</p>
							<p>when used in educational purposes, always cite sources and credit original creators.</p>
							<p>fair use and credits benefit everyone.</p>
						</section>
						<section>
							<h3>reporting abuse</h3>
							<p>we have no way of detecting abusive behavior automatically because cobalt is fully anonymous. however, you can report such activities to us via email and we'll do our best to comply manually: abuse[at]imput.net</p>
							<p><strong>this email is not intended for user support, you will not get a response if your concern is not related to abuse.</strong></p>
							<p>if you're experiencing issues, you can reach out for support via any preferred method on the community page.</p>
						</section>
					</div>
				{:else}
					<div class="downloader-prose loaf-paragraph-text">
						<section>
							<h3>imput</h3>
							<p>cobalt is made with love and care by imput ❤️</p>
							<p>we're a small team of two guys, but we work really hard to make great software that benefits everyone. if you like our work, please consider supporting it on the donate page!</p>
						</section>
						<section>
							<h3>beta testers</h3>
							<p>huge shout-out to our testers for testing updates early and making sure they're stable. they also helped us ship cobalt 10!</p>
							<ul>
								<li>codfish246</li>
								<li>damir</li>
								<li>Hunter</li>
								<li>hyperdefined</li>
								<li>KwiatekMiki</li>
								<li>Lao</li>
								<li>lostdusty</li>
								<li>noblereign</li>
								<li>Spax</li>
								<li>synzr</li>
								<li>vimae</li>
							</ul>
							<p>all links are external and lead to their personal websites or social media.</p>
						</section>
						<section>
							<h3>partners</h3>
							<p>a portion of cobalt's processing infrastructure is provided by our long-standing partner, royalehosting.net!</p>
						</section>
						<section>
							<h3>meowbalt</h3>
							<p>meowbalt is cobalt's speedy mascot, a very expressive cat who loves fast internet.</p>
							<p>all amazing art of meowbalt that you see in cobalt was made by GlitchyPSI. he's also the original creator of the character.</p>
							<p>imput holds legal rights to meowbalt's character design, but not specific artworks that were created by GlitchyPSI.</p>
							<p>we love meowbalt, so we have to set a few rules in place to protect him:</p>
							<ul>
								<li>you cannot use meowbalt's character design in any form that isn't fan art.</li>
								<li>you cannot use meowbalt's design or artworks commercially.</li>
								<li>you cannot use meowbalt's design or artworks in your own projects.</li>
								<li>you cannot use or modify GlitchyPSI's artworks of meowbalt in any form.</li>
							</ul>
							<p>if you create fan art of meowbalt, please share it in our discord server, we'd love to see it!</p>
						</section>
						<section>
							<h3>licenses</h3>
							<p>cobalt api (processing server) code is open source and licensed under AGPL-3.0.</p>
							<p>cobalt frontend code is source first and is licensed under CC-BY-NC-SA 4.0.</p>
							<p>we had to make frontend source first to stop grifters from profiting off our work &amp; from creating malicious clones that deceive people and hurt our public identity. other than commercial use, it follows same principles as many open source licenses.</p>
							<p>we rely on many open source libraries, but also create &amp; distribute our own. you can see the full list of dependencies on github!</p>
						</section>
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<Toasts toaster={toaster} />
</div>

<style>

	.downloader-nav-group {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
	}

	.downloader-nav-spacer {
		flex: 1;
	}

	.downloader-tab-wrap {
		position: relative;
		display: flex;
	}

	.downloader-beta {
		position: absolute;
		top: 0.375rem;
		right: 0.375rem;
		font-size: 0.5rem;
		line-height: 1;
		color: var(--loaf-text-muted);
	}

	.downloader-content {
		position: relative;
		display: flex;
		flex-direction: column;
		overflow: auto;
	}

	.downloader-services-button,
	.downloader-paste {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.downloader-queue {
		position: absolute;
		top: 0.75rem;
		left: 0.75rem;
		z-index: 10;
	}

	.downloader-queue-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--loaf-spacing-sm);
		padding: var(--loaf-spacing-sm) var(--loaf-spacing-lg) var(--loaf-spacing-md);
	}

	.downloader-queue-empty p {
		margin: 0;
		text-align: center;
	}

	.downloader-services {
		position: absolute;
		top: 0.75rem;
		left: 50%;
		translate: -50% 0;
		z-index: 10;
	}

	.downloader-services-button {
		font-size: 0.8125rem;
	}

	/* save view */
	.downloader-save {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--loaf-spacing-lg);
		padding: var(--loaf-spacing-md);
	}

	.downloader-omnibox {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-sm);
		width: min(640px, 100%);
	}

	.downloader-input-row {
	    display: flex;
					flex-direction: row;
					gap: 5px;
	}

	.downloader-input-actions {

		display: flex;
		gap: var(--loaf-spacing-xs);
	}

	.downloader-input-action {
		padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-md) ;
		border-radius: var(--loaf-radius-md);
	}

	.downloader-action-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--loaf-spacing-sm);
		width: 100%;
	}

	.media-downloader :global(button > svg) {
		width: 1.125em;
		height: 1.125em;
		flex-shrink: 0;
	}

	.downloader-dropzone :global(svg) {
		width: 2rem;
		height: 2rem;
	}

	.downloader-terms {
		position: absolute;
		bottom: 0.75rem;
		left: 50%;
		translate: -50% 0;
		margin: 0;
		font-size: 0.75rem;
		color: var(--loaf-text-muted);
	}

	/* remux view */
	.downloader-remux {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--loaf-spacing-lg);
		padding: var(--loaf-spacing-md);
	}

	.downloader-dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--loaf-spacing-sm);
		width: min(640px, 100%);
		padding: var(--loaf-spacing-3xl) var(--loaf-spacing-lg);
		border: 0.125rem dashed var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		color: var(--loaf-text-muted);
		cursor: pointer;

	}


	.downloader-info {
		width: min(640px, 100%);
	}

	.downloader-info h3 {
		margin: 0 0 var(--loaf-spacing-xs);
	}

	/* settings view */
	.downloader-settings {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-lg);
		padding: var(--loaf-spacing-3xl) var(--loaf-spacing-xl) var(--loaf-spacing-xl);
	}

	.downloader-settings-header {
		display: flex;
		align-items: baseline;
		gap: var(--loaf-spacing-md);
	}

	.downloader-settings-header h2,
	.downloader-about h2 {
		margin: 0;
	}

	.downloader-settings-body {
		display: grid;
		grid-template-columns: 14rem 1fr;
		gap: var(--loaf-spacing-2xl);
		align-items: start;
	}

	.downloader-settings-sections {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-lg);
		min-width: 0;
	}

	.downloader-settings-card {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
		padding: var(--loaf-spacing-lg) 1.25rem;
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface, transparent);
	}

	.downloader-settings-group-title {
		margin: var(--loaf-spacing-sm) 0 var(--loaf-spacing-xs);
		font-size: var(--loaf-font-size-sm);
		font-weight: var(--loaf-font-weight-bold);
		color: var(--loaf-text-muted);
		text-transform: lowercase;
	}

	.downloader-settings-group-title:first-child {
		margin-top: 0;
	}

	.downloader-setting-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--loaf-spacing-lg);
		padding: 0.625rem 0;
		flex-wrap: wrap;
	}

	.downloader-setting-row + .downloader-setting-row {
		border-top: var(--loaf-border-width) solid var(--loaf-border-color);
	}

	.downloader-setting-info {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
		flex: 1;
		min-width: 12rem;
	}

	.downloader-setting-title {
		font-weight: var(--loaf-font-weight-bold);
		font-size: var(--loaf-font-size-sm);
	}

	.downloader-setting-description {
		font-size: var(--loaf-font-size-xs, 0.75rem);
		color: var(--loaf-text-muted);
		line-height: var(--loaf-line-height-readable);
	}

	.downloader-setting-control {
		display: flex;
		align-items: center;
		gap: var(--loaf-spacing-sm);
		flex-shrink: 0;
		flex-wrap: wrap;
	}

	.downloader-setting-label {
		font-size: var(--loaf-font-size-xs, 0.75rem);
		color: var(--loaf-text-muted);
		white-space: nowrap;
	}

	.downloader-setting-note {
		margin: var(--loaf-spacing-xs) 0 0;
		font-size: var(--loaf-font-size-xs, 0.75rem);
		color: var(--loaf-text-muted);
		line-height: var(--loaf-line-height-readable);
	}

	.downloader-setting-actions {
		display: flex;
		gap: var(--loaf-spacing-sm);
		flex-wrap: wrap;
		padding: var(--loaf-spacing-sm) 0;
	}

	.downloader-beta-badge {
		display: inline-block;
		margin-left: 0.375rem;
		padding: var(--loaf-spacing-2xs) 0.375rem;
		font-size: 0.625rem;
		font-weight: var(--loaf-font-weight-bold);
		border-radius: var(--loaf-radius-sm);
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, #fff);
		vertical-align: middle;
	}

	.downloader-filename-preview {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xs);
		padding: var(--loaf-spacing-sm) var(--loaf-spacing-md);
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-hover-overlay);
		font-family: var(--loaf-font-family-code);
		font-size: var(--loaf-font-size-xs, 0.75rem);
	}

	/* donate view */
	.downloader-donate {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xl);
		padding: var(--loaf-spacing-xl);
		max-width: 60rem;
		margin: 0 auto;
		width: 100%;
	}

	.downloader-donate-banner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--loaf-spacing-lg);
		padding: var(--loaf-spacing-xl) var(--loaf-spacing-2xl);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-accent-subtle);
		overflow: hidden;
	}

	.downloader-donate-banner-left {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.downloader-donate-title {
		font-size: 1.75rem;
		font-weight: var(--loaf-font-weight-bold);
		line-height: 1.2;
		text-wrap: balance;
	}

	.downloader-donate-subtitle {
		font-size: var(--loaf-font-size-sm);
		color: var(--loaf-text-muted);
	}

	.downloader-donate-banner-right :global(svg) {
		width: 4rem;
		height: 4rem;
	}


	.downloader-donate-card {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-md);
		padding: 1.25rem;
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface, transparent);
	}

	.downloader-donate-card-title {
		font-weight: var(--loaf-font-weight-bold);
		font-size: var(--loaf-font-size-sm);
	}

	.downloader-donate-card-subtitle {
		font-size: var(--loaf-font-size-xs, 0.75rem);
		color: var(--loaf-text-muted);
	}

	.downloader-donate-types {
		display: flex;
		gap: var(--loaf-spacing-sm);
	}

	.downloader-donate-type {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.625rem var(--loaf-spacing-md);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: transparent;

		cursor: pointer;
	}

	.downloader-donate-type-selected {
		border-color: var(--loaf-border-strong);
		background: var(--loaf-surface-selected);
	}

	.downloader-donate-type-text {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-2xs);
		align-items: center;
	}

	.downloader-donate-amounts-scroll {
		overflow-x: auto;
		scrollbar-width: none;
	}

	.downloader-donate-amounts-scroll::-webkit-scrollbar {
		display: none;
	}

	.downloader-donate-amounts {
		display: flex;
		gap: var(--loaf-spacing-sm);
		padding-bottom: var(--loaf-spacing-xs);
	}

	.downloader-donate-amount {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-2xs);
		align-items: center;
		padding: 0.625rem 0.875rem;
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: transparent;

		cursor: pointer;
		white-space: nowrap;
	}


	.downloader-donate-amount-selected {
		border-color: var(--loaf-border-strong);
		background: var(--loaf-surface-selected);
	}

	.downloader-donate-custom {
		display: flex;
		gap: var(--loaf-spacing-sm);
		align-items: center;
	}

	.downloader-donate-custom-input {
		flex: 1;
		padding: var(--loaf-spacing-sm) var(--loaf-spacing-md);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: transparent;

		font-size: var(--loaf-font-size-sm);
	}

	.downloader-donate-custom-input:focus {
		outline: var(--loaf-focus-width) solid var(--loaf-focus-ring);
		outline-offset: calc(-1 * var(--loaf-focus-width));
	}

	.downloader-donate-custom-submit {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--loaf-spacing-sm);
		border: var(--loaf-border-width) solid var(--loaf-accent);
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, #fff);
		cursor: pointer;
	}

	.downloader-donate-share-header {
		display: flex;
		align-items: center;
		gap: var(--loaf-spacing-sm);
	}

	.downloader-donate-share-icon {
		width: 1.25rem;
		height: 1.25rem;
		flex-shrink: 0;
	}

	.downloader-donate-share-body {
		display: flex;
		gap: var(--loaf-spacing-md);
		align-items: center;
	}

	.downloader-donate-qr {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 4rem;
		height: 4rem;
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: transparent;

		cursor: pointer;
		flex-shrink: 0;
	}

	.downloader-donate-qr :global(svg) {
		width: 2rem;
		height: 2rem;
	}

	.downloader-donate-actions {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		flex: 1;
	}

	.downloader-donate-action {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.375rem 0.625rem;
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: transparent;

		cursor: pointer;
		font-size: var(--loaf-font-size-sm);
	}


	.downloader-donate-motivation {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-md);
	}

	.downloader-donate-motivation p {
		margin: 0;
	}

	.downloader-donate-crypto {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-md);
	}

	.downloader-donate-crypto h3 {
		margin: 0;
	}

	.downloader-donate-wallets {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--loaf-spacing-sm);
	}

	.downloader-donate-wallet {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.625rem var(--loaf-spacing-md);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: transparent;

		cursor: pointer;
		text-align: left;
		min-width: 0;
	}



	.downloader-donate-wallet-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.downloader-donate-wallet-icon :global(svg) {
		width: 1.5rem;
		height: 1.5rem;
	}

	.downloader-donate-wallet-text {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-2xs);
		min-width: 0;
	}

	.downloader-donate-wallet-name {
		font-weight: var(--loaf-font-weight-bold);
		font-size: var(--loaf-font-size-sm);
	}

	.downloader-donate-wallet-address {
		font-size: var(--loaf-font-size-xs, 0.7rem);
		color: var(--loaf-text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-family: var(--loaf-font-family-code);
	}

	/* updates view */
	.downloader-updates {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: 0;
		min-height: 0;
	}

	.downloader-updates-frame {
		flex: 1;
		width: 100%;
		min-height: 32rem;
		border: 0;
	}

	/* about view */
	.downloader-about {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-lg);
		padding: var(--loaf-spacing-3xl) var(--loaf-spacing-xl) var(--loaf-spacing-xl);
	}

	.downloader-about-nav {
		margin-bottom: var(--loaf-spacing-sm);
	}

	.downloader-prose {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-xl);
		max-width: 48rem;
	}

	.downloader-prose section {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-sm);
	}

	.downloader-prose h3 {
		margin: 0;
	}

	.downloader-prose p {
		margin: 0;
	}

	.downloader-prose ul {
		margin: 0;
		padding-inline-start: 1.25rem;
	}

	.downloader-about-community {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-lg);
		max-width: 48rem;
	}

	.downloader-about-cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: var(--loaf-spacing-md);
	}

	.downloader-about-card {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-sm);
		padding: var(--loaf-spacing-lg);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface, transparent);

		text-decoration: none;
	}



	.downloader-about-card-header {
		display: flex;
		align-items: center;
		gap: 0.625rem;
	}

	.downloader-donate-options {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
		gap: var(--loaf-spacing-md);
		width: 100%;
	}
	.downloader-about-card-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--loaf-radius-md);
		color: #fff;
		flex-shrink: 0;
	}

	.downloader-about-card-icon :global(svg) {
		width: 1.25rem;
		height: 1.25rem;
	}

	.downloader-about-card-description {
		font-size: var(--loaf-font-size-xs, 0.75rem);
		color: var(--loaf-text-muted);
		line-height: var(--loaf-line-height-readable);
	}

	.downloader-about-note {
		margin: 0;
	}

	/* one authored motion moment: views settle in with the fluid ease */
	@keyframes downloader-view-in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	.downloader-view {
		animation: downloader-view-in var(--loaf-duration-settle) var(--loaf-ease-fluid);
	}

	@media (prefers-reduced-motion: reduce) {
		.downloader-view {
			animation: none;
		}
	}

	/* narrow viewports: the rail becomes a bottom bar and the column stacks */
	@media (max-width: 700px) {
		.media-downloader {
			grid-template-columns: 1fr;
			grid-template-rows: 1fr auto;
		}

		:global(.media-downloader nav.navbar) {
			order: 2;
			width: 100%;
			height: var(--loaf-navbar-height);
		}

		:global(.media-downloader nav.navbar .navbar-tabs) {
			flex-direction: row;
			align-items: center;
		}

		.downloader-nav-group,
		.downloader-tab-wrap {
			flex-direction: row;
		}

		.downloader-settings-body {
			grid-template-columns: 1fr;
		}


		.downloader-donate-banner {
			flex-direction: column;
			text-align: center;
		}
	}
</style>
