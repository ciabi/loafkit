import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import URLButton from '../src/lib/components/inputs-and-buttons/URLButton.svelte';
import URLButtonHarness from './fixtures/URLButtonHarness.svelte';

const props = { displayUrl: 'example.com', label: 'Example' };
const settle = async () => { await new Promise((resolve) => setTimeout(resolve, 0)); flushSync(); };

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	document.body.replaceChildren();
});

it('keeps an explicit image and never requests metadata', async () => {
	const fetchMock = vi.fn();
	vi.stubGlobal('fetch', fetchMock);
	const target = document.createElement('div');
	flushSync(() => mount(URLButton, { target, props: { ...props, href: 'https://example.com', imageSrc: '/chosen.png' } }));
	await settle();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('/chosen.png');
	expect(fetchMock).not.toHaveBeenCalled();
});

it('prefers Open Graph and resolves relative image paths against the response URL', async () => {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<meta property="og:image" content="../preview.png"><meta name="twitter:image" content="/twitter.png">', { status: 200 } )));
	const target = document.createElement('div');
	const instance = flushSync(() => mount(URLButton, { target, props: { ...props, href: 'https://example.com/page' } }));
	await settle();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('https://example.com/preview.png');
	await unmount(instance);
});

it('uses declared icons then root favicon when metadata parsing or an image request fails', async () => {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<link rel="icon" href="//cdn.example/icon.png"><meta property="og:image" content="/missing.png">', { status: 200 })));
	const target = document.createElement('div');
	const instance = flushSync(() => mount(URLButton, { target, props: { ...props, href: 'https://example.com/page' } }));
	await settle();
	const image = target.querySelector('img')!;
	expect(image.getAttribute('src')).toBe('https://example.com/missing.png');
	image.dispatchEvent(new Event('error'));
	flushSync();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('https://cdn.example/icon.png');
	target.querySelector('img')!.dispatchEvent(new Event('error'));
	flushSync();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('https://example.com/favicon.ico');
	target.querySelector('img')!.dispatchEvent(new Event('error'));
	flushSync();
	expect(target.querySelector('img')).toBeNull();
	await unmount(instance);
});

it('falls back to favicon on a CORS failure and aborts metadata reads on unmount', async () => {
	const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
	vi.stubGlobal('fetch', fetchMock);
	const target = document.createElement('div');
	const instance = flushSync(() => mount(URLButton, { target, props: { ...props, href: 'https://blocked.example/page' } }));
	await settle();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('https://blocked.example/favicon.ico');
	const signal = fetchMock.mock.calls[0][1].signal as AbortSignal;
	await unmount(instance);
	expect(signal.aborted).toBe(true);
});

it('restarts discovery for a changed URL and ignores the earlier response', async () => {
	const fetchMock = vi.fn()
		.mockResolvedValueOnce(new Response('<meta property="og:image" content="/first.png">', { status: 200 }))
		.mockResolvedValueOnce(new Response('<meta property="og:image" content="/second.png">', { status: 200 }));
	vi.stubGlobal('fetch', fetchMock);
	const target = document.createElement('div');
	const instance = flushSync(() => mount(URLButtonHarness, { target }));
	await settle();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('https://first.example/first.png');
	target.querySelector('button')!.click();
	await settle();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('https://second.example/second.png');
	expect(fetchMock).toHaveBeenCalledTimes(2);
	await unmount(instance);
});
