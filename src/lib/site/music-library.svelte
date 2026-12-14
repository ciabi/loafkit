<script lang="ts">
	import { onMount, tick } from 'svelte';
	import Navbar from '../components/nav/Navbar.svelte';
	import Card from '../components/misc/Card.svelte';
	import Popover from '../components/misc/Popover.svelte';
	import NavTab from '../components/nav/NavTab.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Slider from '../components/inputs-and-buttons/Slider.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import Explore from '@iconify-svelte/hugeicons/compass';
	import Playlist from '@iconify-svelte/hugeicons/playlist-01';
	import Settings from '@iconify-svelte/hugeicons/settings-01';
	import Add from '@iconify-svelte/hugeicons/add-01';
	import Close from '@iconify-svelte/hugeicons/cancel-01';
	import Play from '@iconify-svelte/hugeicons/play';
	import Pause from '@iconify-svelte/hugeicons/pause';
	import Previous from '@iconify-svelte/hugeicons/previous';
	import Next from '@iconify-svelte/hugeicons/next';
	import Search from '@iconify-svelte/hugeicons/search-01';
	import Menu from '@iconify-svelte/hugeicons/menu-01';
	import Heart from '@iconify-svelte/hugeicons/favourite';
	import Album from '@iconify-svelte/hugeicons/album-01';
	import { musicSources, type musicItem, type musicChart, type musicPlaylist } from './music-sources';

	type View = {
		kind: 'explore' | 'library' | 'settings' | 'playlist' | 'album' | 'artist';
		item?: musicItem;
	};
	type Detail = musicItem & { tracks: musicItem[]; albums: musicItem[] };
	type Player = {
		loadVideoById: (id: string) => void;
		playVideo: () => void;
		pauseVideo: () => void;
		stopVideo: () => void;
		seekTo: (seconds: number, allowSeekAhead: boolean) => void;
		getCurrentTime: () => number;
		getDuration: () => number;
		getVideoUrl: () => string;
		setVolume: (value: number) => void;
		destroy: () => void;
	};
	type youtubeWindow = Window & {
		YT?: { Player: new (element: HTMLElement, options: object) => Player };
		onyoutubeIframeAPIReady?: () => void;
	};
	const navigation = [
		{ kind: 'explore', label: 'Explore', Icon: Explore },
		{ kind: 'library', label: 'Library', Icon: Playlist },
		{ kind: 'settings', label: 'Settings', Icon: Settings }
	] as const;
	let sources = $state<musicItem[]>(musicSources.flatMap((source, index) => {
		try {
			const url = new URL(source);
			const id = url.searchParams.get('list');
			if (
				url.protocol !== 'https:' ||
				!['youtube.com', 'www.youtube.com', 'music.youtube.com', 'm.youtube.com'].includes(
					url.hostname
				) ||
				!id ||
				!/^[\w-]+$/.test(id)
			)
				return [];
			return [
				{ id, title: `playlist ${index + 1}`, image: '', url: source }
			];
		} catch {
			return [];
		}
	}));
	let playlistLoading = $state<Record<string, boolean>>({});
	let playlistErrors = $state<Record<string, string>>({});
	let partialPlaylists = $state<Record<string, boolean>>({});
	const instanceId = $props.id();
	let visits = $state<View[]>([{ kind: 'explore' }]);
	let visitIndex = $state(0);
	const view = $derived(visits[visitIndex]);
	let query = $state('');
	let chart = $state<musicChart | null>(null);
	let chartLoading = $state(true);
	let chartError = $state('');
	let fetchedAt = $state('');
	let failedImages = $state<string[]>([]);
	let detail = $state<Detail | null>(null);
	let detailLoading = $state(false);
	let detailError = $state('');
	let detailRevision = $state(0);
	let liked = $state<musicItem[]>([]);
	let favoriteAlbums = $state<musicItem[]>([]);
	let favoriteArtists = $state<musicItem[]>([]);
	let order = $state('saved');
	let volume = $state(70);
	let audioQuality = $state('auto');
	let crossfade = $state('off');
	let explicitContent = $state(true);
	let privateSession = $state(false);
	let storageReady = $state(false);
	let storageNotice = $state('');
	let queue = $state<musicItem[]>([]);
	let currentId = $state('');
	const current = $derived(queue.find((item) => item.id === currentId));
	let playing = $state(false);
	let position = $state(0);
	let duration = $state(0);
	let playerReady = $state(false);
	let playerCreated = $state(false);
	let playerError = $state('');
	let playerStarted = $state(false);
	let videoOpen = $state(false);
	let videoTrigger: HTMLButtonElement;
	let playerHost: HTMLDivElement;
	let player: Player | undefined;
	let playlistTracks = $state<Record<string, musicItem[]>>({});
	let drawer = $state(false);
	let queueOpen = $state(false);
	let queueTrigger: HTMLButtonElement;
	let queueClose: HTMLButtonElement;
	let navRoot: HTMLElement;
	let browseRoot: HTMLElement;
	let disposed = false;

	async function read<T>(kind: string, id = '', signal?: AbortSignal): Promise<T> {
		const response = await fetch(`/api/music?kind=${kind}&id=${encodeURIComponent(id)}`, {
			signal
		});
		const data = await response.json();
		if (!response.ok) throw new Error(data.message || 'music details couldn’t load. try again.');
		return data;
	}
	async function loadChart() {
		chartLoading = true;
		chartError = '';
		try {
			const data = await read<musicChart & { fetchedAt: string }>('chart');
			if (!disposed) {
				chart = data;
				fetchedAt = data.fetchedAt;
			}
		} catch (error) {
			if (!disposed) chartError = (error as Error).message;
		} finally {
			if (!disposed) chartLoading = false;
		}
	}
	async function loadPlaylistDetails(id: string) {
		if (playlistLoading[id]) return;
		playlistLoading[id] = true;
		playlistErrors[id] = '';
		try {
			const metadata = await read<musicPlaylist>('playlist', id);
			if (disposed) return;
			sources = sources.map((item) => item.id === id
				? { ...item, title: metadata.title, image: metadata.image } : item);
			playlistTracks[id] = metadata.tracks;
			partialPlaylists[id] = metadata.partial;
			// Refresh saved metadata too, including labels left by older visits.
			liked = liked.map((track) => metadata.tracks.find((item) => item.id === track.id) ?? track);
		} catch (error) {
			if (!disposed) playlistErrors[id] = (error as Error).message;
		} finally {
			if (!disposed) playlistLoading[id] = false;
		}
	}
	$effect(() => {
		const target = view;
		void detailRevision;
		detail = null;
		detailError = '';
		if (!['album', 'artist'].includes(target.kind) || !target.item) {
			detailLoading = false;
			return;
		}
		const controller = new AbortController();
		detailLoading = true;
		read<Detail>(target.kind, target.item.id, controller.signal)
			.then((data) => {
				if (!controller.signal.aborted) detail = data;
			})
			.catch((error) => {
				if (!controller.signal.aborted) detailError = error.message;
			})
			.finally(() => {
				if (!controller.signal.aborted) detailLoading = false;
			});
		return () => controller.abort();
	});
	$effect(() => {
		if (!storageReady) return;
		try {
			localStorage.setItem(
				'loaf-music-v2',
				JSON.stringify({ liked, favoriteAlbums, favoriteArtists, order, volume })
			);
		} catch {
			storageNotice = 'browser storage is unavailable. your favorites will last for this visit.';
		}
	});
	$effect(() => {
		if (playerReady) player?.setVolume(volume);
	});
	$effect(() => {
		if (queueOpen) tick().then(() => queueClose?.focus());
	});
	function navigate(next: View) {
		visits = [...visits.slice(0, visitIndex + 1), next];
		visitIndex = visits.length - 1;
		query = '';
		drawer = false;
		tick().then(() => {
			browseRoot?.scrollTo(0, 0);
			browseRoot?.focus();
		});
	}
	function selectNavigation(event: MouseEvent) {
		if (
			event.defaultPrevented ||
			event.button ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		)
			return;
		const link = (event.target as Element)?.closest<HTMLAnchorElement>('a[role="tab"]');
		if (!link || !navRoot?.contains(link)) return;
		const target = navigation.find((item) => link.hash === `#${instanceId}-${item.kind}`);
		if (target) {
			event.preventDefault();
			navigate({ kind: target.kind });
		}
	}
	function saved(items: musicItem[], item: musicItem) {
		return items.some((value) => value.id === item.id);
	}
	function toggle(items: musicItem[], item: musicItem) {
		return saved(items, item) ? items.filter((value) => value.id !== item.id) : [...items, item];
	}
	function filtered(items: musicItem[]) {
		const result = items.filter((item) =>
			`${item.title} ${item.artist ?? ''}`.toLowerCase().includes(query.toLowerCase())
		);
		return order === 'az' ? [...result].sort((a, b) => a.title.localeCompare(b.title)) : result;
	}
	function time(value = 0) {
		return `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
	}
	function enqueue(track: musicItem) {
		if (track.videoId && !saved(queue, track)) queue = [...queue, track];
	}
	async function playTrack(track: musicItem) {
		if (!track.videoId || !playerReady || !player) return;
		videoOpen = true;
		enqueue(track);
		currentId = track.id;
		position = 0;
		duration = 0;
		playerError = '';
		playerStarted = true;
		await tick();
		player.loadVideoById(track.videoId);
	}
	function closeVideo() {
		player?.pauseVideo();
		playing = false;
		videoOpen = false;
		videoTrigger?.focus({ preventScroll: true });
	}
	async function togglePlayback() {
		if (playing) {
			player?.pauseVideo();
			return;
		}
		videoOpen = true;
		await tick();
		if (current) player?.playVideo();
		else if (queue[0]) void playTrack(queue[0]);
	}
	function step(offset: number) {
		const index = queue.findIndex((item) => item.id === currentId) + offset;
		if (index >= 0 && index < queue.length) void playTrack(queue[index]);
	}
	function removeTrack(id: string) {
		queue = queue.filter((item) => item.id !== id);
		if (id === currentId) {
			player?.stopVideo();
			currentId = '';
			playing = false;
			position = 0;
			duration = 0;
		}
	}
	async function closeQueue() {
		queueOpen = false;
		await tick();
		queueTrigger?.focus();
	}
	function playPlaylist(id: string) {
		const tracks = (id === 'liked' ? liked : playlistTracks[id] ?? []).filter((track) => track.videoId);
		if (!playerReady || !tracks.length) return;
		queue = tracks;
		void playTrack(tracks[0]);
	}
	function syncPlayer() {
		if (!playerReady || !player) return;
		if (!playerStarted) return;
		const videoId = new URL(player.getVideoUrl() || 'https://www.youtube.com').searchParams.get(
			'v'
		);
		const track = queue.find((item) => item.videoId === videoId);
		if (track) currentId = track.id;
		position = player.getCurrentTime() || 0;
		duration = player.getDuration() || track?.duration || 0;
		if (track && duration > 0 && track.duration !== duration) {
			track.duration = duration;
		}
	}
	function reset() {
		player?.stopVideo();
		playing = false;
		currentId = '';
		queue = [];
		liked = [];
		favoriteAlbums = [];
		favoriteArtists = [];
		order = 'saved';
		volume = 70;
		audioQuality = 'auto';
		crossfade = 'off';
		explicitContent = true;
		privateSession = false;
		position = 0;
		duration = 0;
		playerStarted = false;
		videoOpen = false;
		playerError = '';
	}
	onMount(() => {
		// Handle local tabs before SvelteKit intercepts their hash links.
		window.addEventListener('click', selectNavigation, true);
		try {
			const data = JSON.parse(localStorage.getItem('loaf-music-v2') ?? '{}');
			const validItems = (value: unknown): musicItem[] =>
				Array.isArray(value)
					? value
							.filter(
								(item) =>
									item &&
									typeof item.id === 'string' &&
									typeof item.title === 'string' &&
									typeof item.image === 'string' &&
									(!item.videoId || /^[\w-]{11}$/.test(item.videoId))
							)
							.slice(0, 500)
					: [];
			liked = validItems(data.liked);
			favoriteAlbums = validItems(data.favoriteAlbums);
			favoriteArtists = validItems(data.favoriteArtists);
			order = data.order === 'az' ? 'az' : 'saved';
			volume = Number.isFinite(data.volume) ? Math.max(0, Math.min(100, data.volume)) : 70;
		} catch {
			storageNotice = 'saved preferences couldn’t load. this visit starts fresh.';
		}
		storageReady = true;
		void loadChart();
		for (const source of sources) void loadPlaylistDetails(source.id);
		if (!sources.length && !liked.some((track) => track.videoId)) {
			return () => {
				disposed = true;
				window.removeEventListener('click', selectNavigation, true);
			};
		}
		const win = window as youtubeWindow;
		let initialized = false;
		function initialize() {
			if (disposed || initialized || !win.YT) return;
			initialized = true;
			playerCreated = true;
			player = new win.YT.Player(playerHost, {
				width: '100%',
				height: '100%',
				playerVars: { playsinline: 1, origin: location.origin },
				events: {
					onReady: () => {
						if (!disposed) {
							playerReady = true;
							player?.setVolume(volume);
						}
					},
					onStateChange: (event: { data: number }) => {
						playing = event.data === 1;
						if (playing) videoOpen = true;
						syncPlayer();
						if (event.data === 0) step(1);
					},
					onError: (event: { data: number }) => {
						playing = false;
						playerError = `youtube couldn’t play this source (code ${event.data}). it may be unavailable or embedding may be disabled.`;
					},
					onAutoplayBlocked: () => {
						playing = false;
						playerError =
							'your browser blocked playback. press play in the visible youtube player.';
					}
				}
			});
		}
		const previousReady = win.onyoutubeIframeAPIReady;
		const ready = () => {
			previousReady?.();
			initialize();
		};
		win.onyoutubeIframeAPIReady = ready;
		if (win.YT?.Player) initialize();
		else if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
			const script = document.createElement('script');
			script.src = 'https://www.youtube.com/iframe_api';
			script.async = true;
			script.onerror = () => {
				if (!disposed)
					playerError = 'the youtube player couldn’t load. check your connection and reload.';
			};
			document.head.append(script);
		}
		const timeout = setTimeout(() => {
			if (!playerReady)
				playerError = 'the youtube player couldn’t connect. check your connection and reload.';
		}, 12000);
		const poll = setInterval(syncPlayer, 1000);
		return () => {
			disposed = true;
			window.removeEventListener('click', selectNavigation, true);
			clearTimeout(timeout);
			clearInterval(poll);
			player?.destroy();
			if (win.onyoutubeIframeAPIReady === ready) win.onyoutubeIframeAPIReady = previousReady;
		};
	});
	const displayedTracks = $derived(
		view.kind === 'playlist'
			? view.item?.id === 'liked'
				? liked
				: (playlistTracks[view.item?.id ?? ''] ?? [])
			: (detail?.tracks ?? [])
	);
	const playlistSource = $derived(view.kind === 'playlist'
		? sources.find((source) => source.id === view.item?.id) : undefined);
	const heading = $derived(
		playlistSource?.title ?? view.item?.title ?? navigation.find((item) => item.kind === view.kind)?.label ?? 'music'
	);
</script>

<svelte:window onkeydown={(event) => {
	if (event.key === 'Escape' && videoOpen && !event.defaultPrevented) {
		event.preventDefault();
		closeVideo();
	}
}} />

{#snippet scrollingTitle(value: string)}
	<span class="music__title" title={value}><span>{value}</span></span>
{/snippet}

{#snippet cover(item: musicItem, artist = false)}
	{#if item.image && !failedImages.includes(item.image)}<img
			class:music__portrait={artist}
			src={item.image}
			alt=""
			loading="lazy"
			onerror={() => (failedImages = [...failedImages, item.image])}
		/>
	{:else}<span class="music__placeholder" class:music__portrait={artist}
			>{#if item.id === 'liked'}<Heart />{:else if artist}<span>{item.title.slice(0, 2)}</span
				>{:else}<Album />{/if}</span
		>{/if}
{/snippet}

{#snippet shelf(title: string, items: musicItem[], kind: 'album' | 'artist')}
	<section class="music__shelf" aria-label={title}>
		<h2>{title}</h2>
		<div class="music__covers">
			{#each filtered(items) as item (item.id)}
				<div class="music__cover">
					<Card
						class="music__art"
						variant="flat"
						onclick={() => navigate({ kind, item })}
					>
						<div class="music__tile">
							{@render cover(item, kind === 'artist')}<strong>{@render scrollingTitle(item.title)}</strong>
							{#if item.artist}<small>{@render scrollingTitle(item.artist)}</small>{/if}
						</div>
					</Card>
				
				</div>
			{:else}<p class="loaf-subtext">{query ? 'no matches on this shelf.' : `save an ${kind} from Explore to keep it here.`}
				</p>{/each}
		</div>
	</section>
{/snippet}

{#snippet trackList(tracks: musicItem[])}
	<div class="music__tracks">
		{#each filtered(tracks) as track (track.id)}
			<div class="music__track" class:music__track--selected={currentId === track.id}>
				<button
					class="loaf-button music__icon"
					aria-label={`play ${track.title}`}
					disabled={!track.videoId || !playerReady}
					onclick={() => playTrack(track)}><Play /></button
				>
				<div class="music__track-info">
					<strong>{@render scrollingTitle(track.title)}</strong><small>
						{#if track.artistId}<button
								class="music__text-link loaf-subtext"
								onclick={() =>
									navigate({
										kind: 'artist',
										item: { id: track.artistId!, title: track.artist ?? 'artist', image: '' }
									})}>{track.artist}</button
							>
						{:else}{track.artist ?? 'youtube video'}{/if}
						{#if track.albumId}<button
								class="music__text-link loaf-subtext"
								onclick={() =>
									navigate({
										kind: 'album',
										item: { id: track.albumId!, title: 'album', image: track.image }
									})}>view album</button
							>{/if}
					</small>
				</div>
				<span class="music__duration">{track.duration ? time(track.duration) : '—:—'}</span>
				<button
					class="loaf-button music__icon"
					aria-label={`like ${track.title}`}
					aria-pressed={saved(liked, track)}
					onclick={() => (liked = toggle(liked, track))}><Heart /></button
				>
				{#if track.videoId}<button
						class="loaf-button music__icon"
						aria-label={`add ${track.title} to queue`}
						disabled={saved(queue, track)}
						onclick={() => enqueue(track)}><Add /></button
					>
				{:else}<a
						class="loaf-button music__icon"
						href={`https://music.youtube.com/search?q=${encodeURIComponent(`${track.artist ?? ''} ${track.title}`)}`}
						target="_blank"
						rel="noopener"
						aria-label={`find ${track.title} on youtube music`}><Search /></a
					>{/if}
			</div>
		{:else}<p class="music__empty">
				{query ? 'no songs match your search.' : 'no tracks here yet.'}
			</p>{/each}
	</div>
{/snippet}
<div class="music">
	<header class="music__top">
		<button
			class="loaf-button music__icon music__mobile"
			aria-label="library navigation"
			aria-expanded={drawer}
			onclick={() => {
				drawer = !drawer;
				queueOpen = false;
			}}><Menu /></button
		>
		<a
			class="music__logo"
			href={`#${instanceId}-explore`}
			onclick={(event) => {
				event.preventDefault();
				navigate({ kind: 'explore' });
			}}><img src="/favicon/favicon.svg" alt="" /><h3>jukebox</h3></a
		>
		<div class="music__history">
			<button
				class="loaf-button music__icon"
				aria-label="back in music"
				disabled={visitIndex === 0}
				onclick={() => {
					visitIndex--;
					query = '';
				}}><Previous /></button
			>
			<button
				class="loaf-button music__icon"
				aria-label="forward in music"
				disabled={visitIndex === visits.length - 1}
				onclick={() => {
					visitIndex++;
					query = '';
				}}><Next /></button
			>
		</div>
		<Input
			aria-label="filter this view"
			placeholder="find something for your ears"
			Icon={Search}
			bind:value={query}
		/>
		<button
			class="loaf-button music__queue-toggle"
			bind:this={queueTrigger}
			aria-expanded={queueOpen}
			onclick={() => {
				queueOpen = !queueOpen;
				drawer = false;
			}}>queue · {queue.length}</button
		>
	</header>
	<div class="music__body">
		<aside
			class="music__nav"
			class:music__nav--open={drawer}
			bind:this={navRoot}
			aria-label="music navigation"
		>
			<Navbar test position="left" class="music__library-navbar">
				{#each navigation as item (item.kind)}<NavTab
						label={item.label}
						Icon={item.Icon}
						layout="horizontal"
						href={`#${instanceId}-${item.kind}`}
						active={view.kind === item.kind ||
							(item.kind === 'library' && view.kind === 'playlist')}
					/>{/each}
			</Navbar>
		</aside>
		<section
			class="music__browse"
			bind:this={browseRoot}
			tabindex="-1"
			aria-label={heading}
			inert={drawer || queueOpen}
		>
			{#if view.kind === 'explore'}
				<div class="music__heading">
					<h2>find your next repeat.</h2>
					<button class="loaf-button" disabled={chartLoading} onclick={loadChart}
						>refresh charts</button
					>
				</div>
				<p class="loaf-subtext">
					Deezer’s chart picks. save a discovery, then find your recording on youtube music.
				</p>
				{#if chartLoading}<p role="status" class="music__empty">getting the latest charts…</p>
				{:else if chartError}<div class="music__empty" role="status">
						<Explore />
						<h3>the charts couldn’t load.</h3>
						<p>{chartError}</p>
						<button class="loaf-button" onclick={loadChart}>try again</button>
					</div>
				{:else if chart}
					{@render shelf('top artists', chart.artists, 'artist')}
					{@render shelf('top albums', chart.albums, 'album')}
					<h2>top songs</h2>
					<p class="loaf-subtext">
						chart metadata only, these songs cannot be played
					</p>
					{@render trackList(chart.tracks)}
					<p class="music__attribution">
						source: <a href="https://www.deezer.com/channels/charts" target="_blank" rel="noopener"
							>Deezer charts</a
						>
						· retrieved {new Date(fetchedAt).toLocaleString()}. Deezer’s ordering, not a worldwide
						chart.
					</p>
				{/if}
			{:else if view.kind === 'library'}
				<h2>your library</h2>
				<section class="music__shelf">
					<h3>playlists</h3>
					<div class="music__playlists">
						{#each [{ id: 'liked', title: 'liked songs', image: '' }, ...sources] as source (source.id)}
							<Card
								class="music__playlist"
								variant="flat"
								onclick={() => navigate({ kind: 'playlist', item: source })}
							>
								<div class="music__tile">
								{@render cover(source)}
								<strong>{@render scrollingTitle(source.title)}</strong><small
										>{source.id === 'liked'
											? `${liked.length} songs · pinned`
											: playlistLoading[source.id] ? 'loading tracks…'
											: playlistErrors[source.id] ? 'details couldn’t load · open to retry'
											: `${playlistTracks[source.id]?.length ?? 0} tracks · youtube music`}</small
									>
								</div>
							</Card>
						{/each}
					</div>
					{#if !sources.length}<p class="loaf-subtext">
							no source playlists yet. add your links in <code>music-sources.ts</code>.
						</p>{/if}
					{#if musicSources.length > sources.length}<p role="status">
							a configured source isn’t a supported HTTPS youtube playlist link.
						</p>{/if}
				</section>
				{@render shelf('favorite artists', favoriteArtists, 'artist')}
				{@render shelf('favorite albums', favoriteAlbums, 'album')}
			{:else if view.kind === 'settings'}
				<h2>settings</h2>
				<div class="music__settings">
					<Field
						><FieldLabel>library order</FieldLabel><Selector
							aria-label="library order"
							bind:selected={order}
							options={[
								{ value: 'saved', label: 'saved order' },
								{ value: 'az', label: 'alphabetical' }
							]}
						/></Field
					>
					<section class="music__preferences" aria-labelledby={`${instanceId}-playback-settings`}>
						<h3 id={`${instanceId}-playback-settings`}>playback & listening</h3>
						<p class="loaf-subtext">demo preferences for this visit. these controls don’t change youtube playback or privacy.</p>
						<Field><FieldLabel>audio quality</FieldLabel><Selector
							aria-label="audio quality" bind:selected={audioQuality}
							options={[
								{ value: 'auto', label: 'automatic' },
								{ value: 'high', label: 'high quality' },
								{ value: 'data-saver', label: 'data saver' }
							]} /></Field>
						<Field><FieldLabel>crossfade</FieldLabel><Selector
							aria-label="crossfade" bind:selected={crossfade}
							options={[
								{ value: 'off', label: 'off' },
								{ value: '3', label: '3 seconds' },
								{ value: '6', label: '6 seconds' }
							]} /></Field>
						<Toggle label="allow explicit content" checked={explicitContent}
							onclick={() => { explicitContent = !explicitContent; }} fullWidth />
						<Toggle label="private listening session" checked={privateSession}
							onclick={() => { privateSession = !privateSession; }} fullWidth />
					</section>
					<p class="loaf-subtext">favorites, library order and volume stay in this browser. the playback queue starts fresh each visit.</p>
					<button class="loaf-button" onclick={reset}>reset favorites, queue & preferences</button>
					{#if storageNotice}<p role="status">{storageNotice}</p>{/if}
				</div>
			{:else if view.item}
				{@const item = detail ?? playlistSource ?? view.item}
				<div class="music__detail" class:music__detail--artist={view.kind === 'artist'}>
					<div class="music__detail-cover">{@render cover(item, view.kind === 'artist')}</div>
					<div>
						<h2>{@render scrollingTitle(item.title)}</h2>
						<p>
							{view.kind === 'artist'
								? 'artist'
								: view.kind === 'album'
									? (item.artist ?? 'album')
									: item.id === 'liked'
										? `${liked.length} saved songs`
										: 'playlist'}
						</p>
						{#if view.kind === 'album' || view.kind === 'artist'}
							<button
								class="loaf-button"
								aria-pressed={saved(view.kind === 'album' ? favoriteAlbums : favoriteArtists, item)}
								onclick={() => {
									if (view.kind === 'album') favoriteAlbums = toggle(favoriteAlbums, item);
									else favoriteArtists = toggle(favoriteArtists, item);
								}}
								><Heart />{saved(view.kind === 'album' ? favoriteAlbums : favoriteArtists, item)
									? 'saved'
									: `save ${view.kind}`}</button
							>
						{:else}<button
								class="loaf-button loaf-primary"
								disabled={!playerReady || !displayedTracks.some((track) => track.videoId)}
								onclick={() => playPlaylist(item.id)}><Play />play now</button
							>{/if}
						{#if item.url}<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a class="music__source-link" href={item.url} target="_blank" rel="noopener"
								>open on {view.kind === 'playlist' ? 'youtube music' : 'Deezer'}</a
							>{/if}
					</div>
				</div>
				{#if view.kind === 'playlist' && item.id !== 'liked'}
					{#if playlistLoading[item.id]}<p role="status">loading playlist tracks…</p>
					{:else if playlistErrors[item.id]}<p role="status">{playlistErrors[item.id]}</p>
						<button class="loaf-button" onclick={() => loadPlaylistDetails(item.id)}>retry playlist</button>
					{:else if partialPlaylists[item.id]}<p role="status">{displayedTracks.length} tracks loaded. the rest couldn’t load.</p>
						<button class="loaf-button" onclick={() => loadPlaylistDetails(item.id)}>retry playlist</button>
					{/if}
				{:else if view.kind !== 'playlist'}<p class="loaf-subtext">
						Deezer metadata · use the search action to find a recording on youtube music. full
						playback isn’t available for these entries.
					</p>{/if}
				{#if detailLoading}<p role="status">loading {view.kind} details…</p>
				{:else if detailError}<p role="status">{detailError}</p>
					<button class="loaf-button" onclick={() => detailRevision++}>retry details</button>
				{:else}<h3>{view.kind === 'artist' ? 'popular songs' : 'tracks'}</h3>
					{@render trackList(displayedTracks)}{/if}
				{#if view.kind === 'artist' && detail?.albums.length}{@render shelf(
						'albums',
						detail.albums,
						'album'
					)}{/if}
			{/if}
		</section>
		<aside class="music__queue" class:music__queue--open={queueOpen} aria-label="playback queue">
			<div class="music__heading">
				<h3>up next <small>{queue.length}</small></h3>
				<button
					class="loaf-button music__icon music__queue-close"
					bind:this={queueClose}
					aria-label="close queue"
					onclick={closeQueue}><Close /></button
				>
			</div>
			{#each queue as track (track.id)}<div
					class="music__queue-track"
					class:music__track--selected={currentId === track.id}
				>
					<button
						class="music__queue-name"
						disabled={!playerReady}
						aria-label={`play ${track.title}`}
						aria-pressed={currentId === track.id}
						onclick={() => playTrack(track)}
						><strong>{@render scrollingTitle(track.title)}</strong><small>{@render scrollingTitle(track.artist ?? 'youtube video')}</small></button
					>
					<button
						class="loaf-button music__icon"
						aria-label={`remove ${track.title} from queue`}
						onclick={() => removeTrack(track.id)}><Close /></button
					>
				</div>{:else}<div class="music__empty">
					<Playlist />
					<h3>nothing to see here</h3>
					<p class="loaf-subtext">choose play now in a playlist, or add a song.</p>
				</div>{/each}
			{#if queue.length}<button
					class="loaf-button music__clear"
					onclick={() => {
						player?.stopVideo();
						queue = [];
						currentId = '';
						playing = false;
						position = 0;
						duration = 0;
					}}>clear queue</button
				>{/if}
		</aside>
	<footer class="music__player">
		<div class="music__controls">
			<div class="music__volume">
				<FieldLabel htmlFor={`${instanceId}-volume`}>volume</FieldLabel>
				<Slider id={`${instanceId}-volume`} aria-label="player volume"
					min={0} max={100} step={1} bind:value={volume} />
			</div>
			<div class="music__video-control">
				<button class="loaf-button" bind:this={videoTrigger}
					aria-expanded={videoOpen} aria-controls={`${instanceId}-video__popover`}
					onclick={() => { if (videoOpen) closeVideo(); else videoOpen = true; }}
					>youtube player</button>
				<Popover id={`${instanceId}-video`} expanded={videoOpen}
					onDismiss={(reason) => { if (reason === 'escape') closeVideo(); }}>
					<p class="loaf-subtext">click again to close</p>
					<div class="music__video" class:music__video--active={playerCreated}>
						<div class="music__video-host" bind:this={playerHost}></div>
						{#if !playerCreated}<div class="music__video-empty">
							<Play /><h3>youtube playback</h3><p class="loaf-subtext"
								>{sources.length || liked.some((track) => track.videoId)
									? 'waiting for the youtube player'
									: 'add a source playlist to get started'}</p>
						</div>{/if}
					</div>
				</Popover>
			</div>
			<div class="music__now">
				<div>
					{#if current}<strong>{@render scrollingTitle(current.title)}</strong><span class="loaf-subtext">{@render scrollingTitle(current.artist ?? '')}</span>{:else}<strong
							>let something good play.</strong
						>{/if}
				</div>
				{#if current}<button
						class="loaf-button music__icon"
						aria-label="like current song"
						aria-pressed={saved(liked, current)}
						onclick={() => (liked = toggle(liked, current))}><Heart /></button
					>{/if}
			</div>
			<div class="music__transport">
				<button
					class="loaf-button music__icon"
					aria-label="previous song"
					disabled={!playerReady || queue.findIndex((item) => item.id === currentId) <= 0}
					onclick={() => step(-1)}><Previous /></button
				>
				<button
					class="loaf-button loaf-primary"
					aria-label={playing ? 'pause' : 'play'}
					disabled={!playerReady || !queue.length}
					onclick={togglePlayback}
					>{#if playing}<Pause />{:else}<Play />{/if}</button
				>
				<button
					class="loaf-button music__icon"
					aria-label="next song"
					disabled={!playerReady ||
						queue.findIndex((item) => item.id === currentId) >= queue.length - 1}
					onclick={() => step(1)}><Next /></button
				>
			</div>
			<div class="music__timeline">
				<div class="music__seek">
					<span>{time(position)}</span><Slider
						aria-label="playback position"
						min={0}
						max={Math.max(duration, 1)}
						value={position}
						disabled={!current || !duration || !playerReady}
						oninput={(event) => player?.seekTo(event.currentTarget.valueAsNumber, true)}
					/><span>{duration ? time(duration) : '—:—'}</span>
				</div>
			</div>
			{#if playerError}<p class="music__player-error" role="status">{playerError}</p>{/if}
		</div>
	</footer>
	</div>
</div>

<style>
	.music {
		color: var(--loaf-text);
		background: var(--loaf-surface);
		border-radius: var(--loaf-radius-lg);
		font-size: 14px;
		height: min(900px, 100dvh);
		min-width: 0;
		min-height: 0;
		overflow: hidden;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		position: relative;
		isolation: isolate;
	}
	.music :global(svg) {
		width: 20px;
		height: 20px;
		flex-shrink: 0;
	}
	.music :global(.loaf-button) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		min-height: 44px;
		padding: 0.6rem 0.8rem;
	}
	.music button {
		cursor: pointer;
	}
	.music button:disabled {
		cursor: default;
	}
	.music .music__icon {
		min-width: 44px;
		min-height: 44px;
		padding: 0.6rem;
		border: 0;
		box-shadow: none;
		background: transparent;
		color: inherit;
	}
	.music .music__icon:hover {
		background: var(--loaf-surface-secondary);
	}
	.music .music__icon[aria-pressed='true'] {
		color: var(--loaf-accent);
	}
	.music :is(button, a):focus-visible {
		outline: 2px solid var(--loaf-accent);
		outline-offset: 3px;
	}



	.music__top {
		display: flex;
		gap: 0.75rem;
		align-items: center;
		padding: 0.8rem 1rem;
		border-bottom: 1px solid var(--loaf-border-color);
	}
	.music__logo {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 1.5rem;
		text-decoration: none;
		color: inherit;
		margin-right: 1rem;
	}
	.music__logo img {
		width: 32px;
	}
	.music__history {
		display: flex;
	}
	.music__top :global(.input-wrapper) {
		max-width: 30rem;
		flex: 1;
	}
	.music__body {
		display: grid;
		grid-template-columns: 158px minmax(0, 1fr) 250px;
		grid-template-rows: minmax(0, 1fr) auto;
		min-height: 0;
		position: relative;
	}
	.music__nav {
		min-height: 0;
		grid-column: 1;
		grid-row: 1 / -1;
	}
	.music__nav :global(.music__library-navbar) {
		width: 100%;
		--loaf-navbar-width: 0px;
		--loaf-navbar-font-size: 0.9rem;
		--loaf-navbar-tab-padding-horizontal: 0.75rem;
	}
	.music__nav :global(.navbar-tabs) {
		padding-top: 1.1rem;
		gap: 0.4rem;
	}
	.music__browse {
		min-width: 0;
		min-height: 0;
		grid-column: 2;
		grid-row: 1;
		overflow: auto;
		padding: 1.8rem;
		overscroll-behavior: contain;
	}
	.music__heading {
		display: flex;
		gap: 1rem;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
	}
	.music__heading h3 {
		margin: 0;
	}
	.music__shelf {
		margin: 1rem 0;
	}
	.music__covers,
	.music__playlists {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 9rem), 1fr));
		gap: 0.9rem;
		padding: 0.25rem 0.25rem 0.5rem;
	}
	.music__cover {
		min-width: 0;
		position: relative;
	}
	.music__tile {
		display: grid;
		min-width: 0;
		gap: 0.5rem;
	}
	.music__tile img,
	.music__placeholder {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: var(--loaf-radius-md);
	}
	.music__tile strong {
		line-height: 1.3;
	}
	.music__cover > .music__icon {
		margin-top: 0.2rem;
	}
	.music .music__placeholder {
		display: grid;
		place-items: center;
		background: var(--loaf-surface-secondary);
	}
	.music__placeholder > span {
		font-size: 2.3rem;
		font-weight: 600;
	}
	.music__placeholder :global(svg) {
		width: 36px;
		height: 36px;
	}
	.music .music__portrait {
		border-radius: 50%;
	}
	.music__empty {
		padding: 2rem 0.5rem;
		text-align: center;
	}
	.music__empty > :global(svg) {
		width: 36px;
		height: 36px;
		margin: 0 auto 1rem;
	}
	.music__empty h3 {
		margin: 0.7rem 0;
	}
	.music__attribution {
		font-size: 0.75rem;
		margin-top: 2rem !important;
	}
	.music__title {
		display: block;
		width: 100%;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		container-type: inline-size;
	}
	.music__title > span {
		display: inline-block;
		white-space: nowrap;
	}
	.music__title:hover > span,
	.music :global(:is(button, a):focus-visible .music__title > span) {
		animation: music-title-scroll 6s ease-in-out infinite alternate;
	}
	@keyframes music-title-scroll {
		0%, 20% { transform: translateX(0); }
		80%, 100% { transform: translateX(min(0px, calc(100cqw - 100%))); }
	}
	@media (prefers-reduced-motion: reduce) {
		.music__title:hover > span,
		.music :global(:is(button, a):focus-visible .music__title > span) {
			animation: none;
		}
	}
	.music__track {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		padding: 0.5rem 0.25rem;
		border-bottom: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-sm);
	}
	.music__track-info {
		flex: 1;
		min-width: 0;
	}
	.music__track-info strong {
		display: block;
		overflow-wrap: anywhere;
		line-height: 1.3;
	}
	.music__track-info small {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.7rem;
		margin-top: 0.3rem;
	}
	.music__text-link {
		background: transparent;
		border: 0;
		padding: 0;
		box-shadow: none;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.music__duration {
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
	}
	.music__detail {
		display: flex;
		align-items: end;
		gap: 1.4rem;
		margin: 0 0 1.5rem;
	}
	.music__detail-cover {
		width: clamp(100px, 22%, 180px);
		flex-shrink: 0;
	}
	.music__detail > div:last-child {
		min-width: 0;
		flex: 1;
	}
	.music__detail-cover img {
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: var(--loaf-radius-md);
	}
	.music__source-link {
		display: block;
		margin-top: 0.8rem;
		font-size: 0.8rem;
	}
	.music__settings {
		max-width: 38rem;
		display: grid;
		gap: 1.2rem;
		padding-top: 1.8rem;
	}
	.music__settings p {
		margin: 0;
	}
	.music__settings h3 {
		margin-bottom: 0;
	}
	.music__preferences {
		display: grid;
		gap: 1rem;
	}
	.music__preferences :global(.toggle-container) {
		justify-content: space-between;
	}
	.music__queue {
		min-width: 0;
		min-height: 0;
		grid-column: 3;
		grid-row: 1 / -1;
		overflow: auto;
		border-left: 1px solid var(--loaf-border-color);
		padding: 1.5rem 0.75rem;
	}
	.music__queue-track {
		display: flex;
		align-items: center;
		padding: 0.5rem;
		gap: 0.25rem;
		border-radius: var(--loaf-radius-md);
	}
	.music__queue-name {
		flex: 1;
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.25rem;
		text-align: left;
		border: 0;
		background: transparent;
		color: inherit;
		box-shadow: none;
		padding: 0.25rem;
	}
	.music__queue-name strong {
		overflow-wrap: anywhere;
		font-size: 0.85rem;
		line-height: 1.3;
	}
	.music__track--selected {
		background: var(--loaf-surface-secondary);
	}
	.music__track--selected strong {
		color: var(--loaf-accent);
	}
	.music__clear {
		margin-top: 1rem;
	}
	.music__player {
		display: grid;
		grid-column: 2;
		grid-row: 2;
		min-width: 0;
		gap: 0.6rem;
		padding: 0.75rem 1rem;
		border-top: 1px solid var(--loaf-border-color);
		background: var(--loaf-surface);
	}
	.music__controls {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		gap: 0.5rem 0.8rem;
		align-items: center;
	}
	.music__now {
		grid-column: 1;
		grid-row: 1 / 3;
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.music__now > div {
		flex: 1;
		display: grid;
		gap: 0.3rem;
		min-width: 0;
	}
	.music__now strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.music__transport {
		grid-column: 2;
		grid-row: 2;
		display: flex;
		gap: 0.6rem;
		justify-content: center;
	}
	.music__transport > .loaf-primary {
		min-width: 58px;
	}
	.music__timeline {
		grid-column: 1 / -1;
		grid-row: 3;
		display: flex;
		min-width: 0;
		gap: 1rem;
		align-items: center;
	}
	.music__seek {
		display: flex;
		flex: 1;
		min-width: 0;
		gap: 0.7rem;
		align-items: center;
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
	}
	.music__volume {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		flex-shrink: 0;
	}
	.music__volume :global(.field__label) {
		font-size: 0.75rem;
	}
	.music__timeline :global(.slider),
	.music__volume :global(.slider) {
		flex: 1;
		min-width: 0;
	}
	.music__player-error {
		font-size: 0.75rem;
		margin: 0 !important;
		grid-column: 1 / -1;
	}
	.music__video {
		width: 100%;
		height: 200px;
		margin-inline: auto;
		position: relative;
	}
	.music__video-control {
		grid-column: 3;
		grid-row: 2;
		position: relative;
		justify-self: end;
	}
	.music__video-control :global(.popover-container) {
		position: absolute;
		top: auto;
		bottom: calc(100% + 0.5rem);
		right: 0;
		width: min(18rem, calc(100vw - 2rem));
		max-width: none;
		max-height: none;
		transform-origin: bottom right;
	}
	.music__video:not(.music__video--active) {
		height: 120px;
	}
	.music__video-host {
		display: none;
	}
	.music__video--active .music__video-host,
	.music__video--active :global(iframe) {
		display: block;
		width: 100%;
		height: 200px;
		min-width: 200px;
		border: 0;
	}
	.music__video-empty {
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 1rem;
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-md);
		text-align: center;
	}
	.music__mobile,
	.music__queue-toggle,
	.music__queue-close {
		display: none !important;
	}
	@media (max-width: 1100px) {
		.music__body {
			grid-template-columns: 145px minmax(0, 1fr);
		}
		.music__queue {
			display: none;
		}
		.music__queue-toggle,
		.music__queue-close {
			display: inline-flex !important;
		}
		.music__queue--open {
			display: block;
			position: absolute;
			inset: 0 0 0 auto;
			width: min(340px, 100%);
			z-index: 4;
			background: var(--loaf-surface);
			box-shadow: var(--loaf-shadow-md);
		}
		.music__player {
			gap: 0.5rem;
		}
		.music__controls {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.music__now {
			grid-row: 2;
		}
		.music__video-control {
			grid-column: 1;
			grid-row: 1;
			justify-self: start;
		}
		.music__video-control :global(.popover-container) {
			left: 0;
			right: auto;
			transform-origin: bottom left;
		}
		.music__timeline {
			grid-column: 1 / -1;
		}
	}
	@media (max-width: 650px) {
		.music {
			height: 100dvh;
			border-radius: 0;
		}
		.music__top {
			display: grid;
			grid-template-columns: 44px minmax(0, 1fr) auto;
			gap: 0.25rem;
			padding: 0.6rem;
		}
		.music__top :global(.input-wrapper) {
			grid-column: 1 / 3;
			grid-row: 2;
			min-width: 0;
			max-width: 100%;
			margin: 0;
		}
		.music__queue-toggle {
			grid-column: 3;
			grid-row: 2;
		}
		.music__logo {
			margin-right: auto;
			font-size: 1.25rem;
		}
		.music__logo img {
			width: 25px;
		}
		.music__mobile {
			display: inline-flex !important;
		}
		.music__history {
			grid-column: 3;
			grid-row: 1;
			gap: 0;
		}
		.music__history .music__icon {
			min-width: 36px;
			padding: 0.4rem;
		}
		.music__body {
			grid-template-columns: minmax(0, 1fr);
		}
		.music__browse {
			grid-column: 1;
			padding: 1.2rem;
		}
		.music__nav {
			display: none;
		}
		.music__nav--open {
			display: block;
			position: absolute;
			inset: 0 auto 0 0;
			width: min(260px, 100%);
			z-index: 4;
			box-shadow: var(--loaf-shadow-md);
		}
		.music__queue--open {
			width: 100%;
		}
		.music__heading {
			flex-wrap: wrap;
			gap: 0.7rem;
		}
		.music__detail {
			align-items: start;
			gap: 1rem;
		}
		.music__detail h2 {
			font-size: 1.7rem;
			overflow-wrap: anywhere;
		}
		.music__covers,
		.music__playlists {
			grid-template-columns: repeat(auto-fill, minmax(min(100%, 7rem), 1fr));
		}
		.music__track {
			gap: 0;
		}
		.music__track .music__icon {
			min-width: 44px;
			padding: 0.45rem;
		}
		.music__player {
			grid-column: 1;
			padding: 0.6rem 1rem;
		}
		.music__video:not(.music__video--active) {
			height: 80px;
		}
		.music__controls {
			gap: 0.5rem;
		}
		.music__now small {
			font-size: 0.75rem;
		}
	}
</style>
