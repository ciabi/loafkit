import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readYoutubePlaylist } from '../src/lib/server/youtube-playlist.ts';

const playlistId = 'PLmXXXZlt0fLNP7HW9kX_6grd9SU_gqpaL';

function video(index, extra = {}) {
	return { playlistVideoRenderer: {
		videoId: String(index).padStart(11, '0'),
		title: { runs: [{ text: `song ${index} {a} "quoted"` }] },
		shortBylineText: { runs: [{ text: 'the artist' }] },
		thumbnail: { thumbnails: [{ url: 'https://i.ytimg.com/test.jpg' }] },
		lengthSeconds: '215', isPlayable: true, ...extra
	} };
}

const initialData = {
	metadata: { playlistMetadataRenderer: { title: '  evening radio  ' } },
	contents: { playlistVideoListRenderer: { contents: [
		...Array.from({ length: 100 }, (_, index) => video(index)),
		{ continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token: 'next-page' } } } }
	] } }
};
const playlistPage = `<script>ytcfg.set({"unrelated":true});ytcfg.set({"INNERTUBE_CONTEXT" : {"client":{"clientName":"WEB","clientVersion":"fixture"}}});</script><script>var ytInitialData=${JSON.stringify(initialData)};</script>`;

test('loads playlist metadata and later pages without a per-video lookup limit', async () => {
	let requests = 0;
	const playlist = await readYoutubePlaylist(playlistId, async (url, options) => {
		requests++;
		if (requests === 1) {
			assert.equal(url, `https://www.youtube.com/playlist?list=${playlistId}&hl=en`);
			return new Response(playlistPage);
		}
		assert.equal(url, 'https://www.youtube.com/youtubei/v1/browse?prettyPrint=false');
		assert.equal(JSON.parse(options.body).continuation, 'next-page');
		return Response.json({ onResponseReceivedActions: [{ appendContinuationItemsAction: { continuationItems: [
			video(99), ...Array.from({ length: 25 }, (_, index) => video(index + 100)),
			video(125, { lengthSeconds: undefined, lengthText: { simpleText: '1:02:03' } }),
			video(126, { title: { simpleText: 'private video' }, isPlayable: false, lengthSeconds: undefined })
		] } }] });
	});
	assert.equal(requests, 2);
	assert.equal(playlist.title, 'evening radio');
	assert.equal(playlist.tracks.length, 127);
	assert.equal(playlist.tracks[64].title, 'song 64 {a} "quoted"');
	assert.equal(playlist.tracks[124].artist, 'the artist');
	assert.equal(playlist.tracks[124].duration, 215);
	assert.equal(playlist.tracks[125].duration, 3723);
	assert.equal(playlist.tracks[126].duration, undefined);
	assert.equal(playlist.tracks[126].videoId, undefined);
	assert.equal(playlist.partial, false);
});

test('retains loaded tracks and reports when a later page fails', async () => {
	let requests = 0;
	const playlist = await readYoutubePlaylist(playlistId, async () => ++requests === 1
		? new Response(playlistPage) : new Response('', { status: 503 }));
	assert.equal(playlist.tracks.length, 100);
	assert.equal(playlist.partial, true);
});

test('rejects missing, private or changed provider pages instead of inventing metadata', async () => {
	for (const page of ['<html>consent required</html>', '<script>var ytInitialData = {};</script>']) {
		await assert.rejects(readYoutubePlaylist(playlistId, async () => new Response(page)));
	}
	await assert.rejects(readYoutubePlaylist(playlistId, async () => new Response('', { status: 404 })));
});
