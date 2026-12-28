import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { MusicItem } from '$lib/site/examples/music-sources';
import { readYoutubePlaylist } from '$lib/server/youtube-playlist';

export const prerender = false;

// Only fixed, read-only provider endpoints are reachable through this route.
type DeezerItem = {
	id: number; title?: string; name?: string; duration?: number; link?: string;
	cover_medium?: string; picture_medium?: string;
	artist?: { id: number; name: string }; album?: { id: number; cover_medium?: string };
};
function item(value: DeezerItem): MusicItem {
	return {
		id: String(value.id), title: value.title ?? value.name ?? 'untitled',
		image: value.cover_medium ?? value.picture_medium ?? value.album?.cover_medium ?? '',
		artist: value.artist?.name, artistId: value.artist ? String(value.artist.id) : undefined,
		albumId: value.album ? String(value.album.id) : undefined,
		duration: value.duration, url: value.link
	};
}

export const GET: RequestHandler = async ({ url, fetch }) => {
	const kind = url.searchParams.get('kind') ?? 'chart';
	const id = url.searchParams.get('id') ?? '';
	if (!['chart', 'album', 'artist', 'video', 'playlist'].includes(kind) ||
		(kind !== 'chart' && !(kind === 'playlist' ? /^[\w-]{10,100}$/ : kind === 'video' ? /^[\w-]{11}$/ : /^\d{1,15}$/).test(id))) {
		return json({ message: 'invalid music request.' }, { status: 400 });
	}
	async function read(path: string) {
		const response = await fetch(path, { signal: AbortSignal.timeout(8000) });
		if (!response.ok) throw new Error('provider unavailable');
		const data = await response.json();
		if (data.error) throw new Error('provider unavailable');
		return data;
	}
	try {
		if (kind === 'playlist') {
			return json(await readYoutubePlaylist(id, fetch));
		}
		if (kind === 'video') {
			const sourceUrl = `https://www.youtube.com/watch?v=${id}`;
			const data = await read(`https://www.youtube.com/oembed?url=${encodeURIComponent(sourceUrl)}&format=json`);
			if (typeof data.title !== 'string' || !data.title.trim()) throw new Error('missing title');
			return json({ id: `youtube:${id}`,
				videoId: id, title: data.title.trim(),
				artist: data.author_name, image: data.thumbnail_url } satisfies MusicItem);
		}
		const base = 'https://api.deezer.com';
		if (kind === 'chart') {
			const data = await read(`${base}/chart/0?limit=10`);
			if (!data.artists?.data || !data.albums?.data || !data.tracks?.data) throw new Error('invalid chart');
			return json({ artists: data.artists.data.map(item), albums: data.albums.data.map(item),
				tracks: data.tracks.data.map(item), fetchedAt: new Date().toISOString() });
		}
		const data = await read(`${base}/${kind}/${id}`);
		const tracks = kind === 'album' ? data.tracks : await read(`${base}/artist/${id}/top?limit=20`);
		const albums = kind === 'artist' ? await read(`${base}/artist/${id}/albums?limit=12`) : null;
		return json({ ...item(data), tracks: (tracks?.data ?? []).map((track: DeezerItem) => item({
			...track, artist: track.artist ?? data.artist,
			album: track.album ?? (kind === 'album' ? { id: data.id, cover_medium: data.cover_medium } : undefined)
		})), albums: (albums?.data ?? []).map(item) });
	} catch {
		return json({ message: kind === 'playlist'
			? 'the playlist details couldn’t load. try again or open it on YouTube Music. private playlists need separate access.'
			: kind === 'video'
			? 'YouTube video details couldn’t load. the video may be private, removed, or the service may be unreachable.'
			: 'Deezer couldn’t be reached. check your connection and try again.' }, { status: 502 });
	}
};
