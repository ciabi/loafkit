export type Mode = 'auto' | 'audio' | 'mute';
export type Quality = '1080p' | '720p' | '480p' | '360p';
export type Container = 'auto' | 'mp4' | 'webm' | 'mkv';

export type Route = 'save' | 'remux' | 'settings' | 'donate' | 'updates' | 'about';

export const DEFAULT_SETTINGS: Settings = {
	quality: '1080p',
	container: 'auto',
	keepMetadata: true,
	allowH265: false,
	convertGif: false,
	localProcessing: true
};

export interface Settings {
	quality: Quality;
	container: Container;
	keepMetadata: boolean;
	allowH265: boolean;
	convertGif: boolean;
	localProcessing: boolean;
}

export type RequestKind = 'video' | 'audio';

export interface DownloadRequest {
	url: string;
	service: string;
	kind: RequestKind;
	mode: Mode;
	quality: Quality;
	container: Container;
	keepMetadata: boolean;
	allowH265: boolean;
	convertGif: boolean;
	localProcessing: boolean;
}

export type ParseResult =
	| { ok: true; url: URL; service: string; kind: RequestKind }
	| { ok: false; message: string };

interface Service {
	host: string;
	label: string;
	kind?: RequestKind;
}

export const SERVICES: Service[] = [
	{ host: 'youtube.com', label: 'YouTube' },
	{ host: 'youtu.be', label: 'YouTube' },
	{ host: 'vimeo.com', label: 'Vimeo' },
	{ host: 'dailymotion.com', label: 'Dailymotion' },
	{ host: 'twitch.tv', label: 'Twitch' },
	{ host: 'tiktok.com', label: 'TikTok' },
	{ host: 'instagram.com', label: 'Instagram' },
	{ host: 'facebook.com', label: 'Facebook' },
	{ host: 'reddit.com', label: 'Reddit' },
	{ host: 'twitter.com', label: 'Twitter' },
	{ host: 'x.com', label: 'Twitter' },
	{ host: 'snapchat.com', label: 'Snapchat' },
	{ host: 'pinterest.com', label: 'Pinterest' },
	{ host: 'tumblr.com', label: 'Tumblr' },
	{ host: 'streamable.com', label: 'Streamable' },
	{ host: 'loom.com', label: 'Loom' },
	{ host: 'bilibili.com', label: 'Bilibili' },
	{ host: 'rutube.ru', label: 'Rutube' },
	{ host: 'vk.com', label: 'VK' },
	{ host: 'newgrounds.com', label: 'Newgrounds' },
	{ host: 'soundcloud.com', label: 'SoundCloud', kind: 'audio' },
	{ host: 'bluesky.com', label: 'Bluesky' }
];

const AUDIO_EXT = /\.(mp3|ogg|opus|wav|m4a|flac)(\?|#|$)/i;
const MEDIA_EXT = /\.(mp4|webm|mov|mkv|avi|mp3|ogg|opus|wav|m4a|flac)(\?|#|$)/i;

export function parseLink(raw: string): ParseResult {
	const value = raw.trim();
	if (!value) return { ok: false, message: 'paste a link first' };

	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return { ok: false, message: 'that doesn’t look like a link yet. try adding https://' };
	}

	if (url.protocol !== 'http:' && url.protocol !== 'https:') {
		return { ok: false, message: 'links need to start with http or https' };
	}

	const host = url.hostname.toLowerCase().replace(/^www\./, '');
	const service = SERVICES.find((entry) => host === entry.host || host.endsWith(`.${entry.host}`));
	const isAudio = AUDIO_EXT.test(url.pathname) || service?.kind === 'audio';

	if (!service && !MEDIA_EXT.test(url.pathname)) {
		const named = host ? ` (${host})` : '';
		return {
			ok: false,
			message: `this link isn’t from a supported service${named}. try a supported service or a direct media file.`
		};
	}

	return { ok: true, url, service: service?.label ?? 'direct link', kind: isAudio ? 'audio' : 'video' };
}

export function buildRequest(
	parsed: Extract<ParseResult, { ok: true }>,
	mode: Mode,
	settings: Settings
): DownloadRequest {
	return {
		url: parsed.url.href,
		service: parsed.service,
		kind: parsed.kind,
		mode,
		quality: settings.quality,
		container: settings.container,
		keepMetadata: settings.keepMetadata,
		allowH265: settings.allowH265,
		convertGif: settings.convertGif,
		localProcessing: settings.localProcessing
	};
}

export function describeRequest(request: DownloadRequest): Array<[string, string]> {
	return [
		['service', request.service],
		['type', request.kind],
		['mode', request.mode],
		['quality', request.quality],
		['container', request.container],
		['metadata', request.keepMetadata ? 'kept' : 'stripped'],
		['h265', request.allowH265 ? 'allowed' : 'not allowed'],
		['gif', request.convertGif ? 'on' : 'off'],
		['processing', request.localProcessing ? 'on this device' : 'elsewhere']
	];
}