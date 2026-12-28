import type { MusicItem, MusicPlaylist } from '../site/examples/music-sources';

type Data = Record<string, unknown>;

function object(value: unknown): Data {
	return value && typeof value === 'object' ? value as Data : {};
}

function find(value: unknown, key: string): unknown {
	if (!value || typeof value !== 'object') return;
	const data = object(value);
	if (key in data) return data[key];
	for (const child of Object.values(data)) {
		const result = find(child, key);
		if (result !== undefined) return result;
	}
}

function text(value: unknown): string {
	const data = object(value);
	if (typeof data.simpleText === 'string') return data.simpleText;
	return Array.isArray(data.runs)
		? data.runs.map((run) => object(run).text ?? '').join('') : '';
}

// Read just the JSON assignment; never evaluate scripts returned by the provider.
function assignedJson(html: string, marker: RegExp): Data {
	const match = marker.exec(html);
	if (!match) return {};
	const start = html.indexOf('{', match.index + match[0].length);
	let depth = 0;
	let quoted = false;
	let escaped = false;
	for (let index = start; index >= 0 && index < html.length; index++) {
		const char = html[index];
		if (quoted) {
			if (escaped) escaped = false;
			else if (char === '\\') escaped = true;
			else if (char === '"') quoted = false;
		} else if (char === '"') quoted = true;
		else if (char === '{') depth++;
		else if (char === '}' && --depth === 0) return object(JSON.parse(html.slice(start, index + 1)));
	}
	return {};
}

export async function readYoutubePlaylist(id: string, fetch: typeof globalThis.fetch): Promise<MusicPlaylist> {
	const response = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(id)}&hl=en`, {
		signal: AbortSignal.timeout(8000)
	});
	if (!response.ok) throw new Error('playlist unavailable');
	const html = await response.text();
	const data = assignedJson(html, /(?:var\s+)?ytInitialData\s*=\s*/);
	const title = object(find(data, 'playlistMetadataRenderer')).title;
	const list = object(find(data, 'playlistVideoListRenderer'));
	if (typeof title !== 'string' || !title.trim() || !Array.isArray(list.contents)) {
		throw new Error('playlist details unavailable');
	}
	const context = assignedJson(html, /"INNERTUBE_CONTEXT"\s*:\s*/);
	const tracks: MusicItem[] = [];
	const seen = new Set<string>();
	let contents: unknown[] = list.contents;
	let continuation = '';
	for (let page = 0; page < 20; page++) {
		for (const entry of contents) {
			const video = object(object(entry).playlistVideoRenderer);
			const videoId = video.videoId;
			if (typeof videoId !== 'string' || !/^[\w-]{11}$/.test(videoId) || seen.has(videoId)) continue;
			seen.add(videoId);
			const thumbnails = object(video.thumbnail).thumbnails;
			const image = Array.isArray(thumbnails) ? object(thumbnails.at(-1)).url : '';
			const length = text(video.lengthText);
			const seconds = video.lengthSeconds !== undefined ? Number(video.lengthSeconds)
				: /^\d+(?::\d{2}){1,2}$/.test(length)
					? length.split(':').reduce((total, part) => total * 60 + Number(part), 0) : NaN;
			const label = text(video.title);
			tracks.push({
				id: `youtube:${videoId}`, videoId: video.isPlayable === false ? undefined : videoId,
				title: label || 'unavailable video',
				artist: text(video.shortBylineText) || text(video.longBylineText) || undefined,
				image: typeof image === 'string' ? image : '',
				duration: Number.isFinite(seconds) && seconds > 0 ? seconds : undefined,
				url: `https://www.youtube.com/watch?v=${videoId}`
			});
		}
		const token = object(find(contents, 'continuationCommand')).token;
		continuation = typeof token === 'string' ? token : '';
		if (!continuation || !Object.keys(context).length || page === 19) break;
		try {
			const next = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
				method: 'POST', headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ context, continuation }), signal: AbortSignal.timeout(8000)
			});
			if (!next.ok) break;
			const items = object(find(await next.json(), 'appendContinuationItemsAction')).continuationItems;
			if (!Array.isArray(items)) break;
			contents = items;
		} catch {
			break;
		}
	}
	return { id, title: title.trim(), image: tracks.find((track) => track.image)?.image ?? '',
		url: `https://music.youtube.com/playlist?list=${id}`, tracks, partial: !!continuation };
}
