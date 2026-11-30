import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import MediaDownloader from '../src/lib/site/media-downloader.svelte';

const instances: ReturnType<typeof mount>[] = [];

beforeEach(() => {
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener() {},
		removeEventListener() {}
	}));
	vi.stubGlobal('ResizeObserver', class {
		observe() {}
		disconnect() {}
	});
});

afterEach(async () => {
	for (const instance of instances.splice(0)) await unmount(instance);
	vi.unstubAllGlobals();
});

it.each([false, true])('keeps quality and audio settings connected across tabs (compact: %s)', async (compact) => {
	const target = document.createElement('div');
	document.body.append(target);
	flushSync(() => instances.push(mount(MediaDownloader, { target, props: { compact } })));
	const click = async (label: string, scope: ParentNode = target) => {
		const button = [...scope.querySelectorAll<HTMLButtonElement>('button')]
			.find((item) => item.textContent?.trim() === label)!;
		expect(button).toBeTruthy();
		button.click();
		await tick();
	};
	const checkQuality = (value: string) => {
		const group = target.querySelector('#download-quality')!;
		expect(group.getAttribute('role')).toBe('group');
		expect(document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent).toBe('video quality');
		const buttons = [...group.querySelectorAll<HTMLButtonElement>('button')];
		expect(buttons.map((button) => button.textContent)).toEqual(['720p', '1080p', '2160p']);
		for (const button of buttons) {
			const selected = button.textContent === `${value}p`;
			expect(button.type).toBe('button');
			expect(button.getAttribute('aria-pressed')).toBe(String(selected));
			expect(button.classList.contains('loaf-active')).toBe(selected);
		}
	};
	await click('settings');
	checkQuality('1080');

	for (const quality of ['720', '1080', '2160']) {
		await click(`${quality}p`);
		checkQuality(quality);
		expect(target.querySelector('.downloader__filename')?.textContent).toContain(`media-01.mp4 · ${quality}p`);
		await click('about');
		await click('save');
		await click('use example url');
		target.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
		await tick();
		expect(target.querySelector('.workflow__item .workflow__meta')?.textContent).toContain(`auto · ${quality}p · simulated`);
		await click('settings');
		checkQuality(quality);
	}

	await click('save');
	await click('audio');
	for (const format of ['mp3', 'opus', 'wav']) {
		await click('settings');
		checkQuality('2160');
		target.querySelector<HTMLButtonElement>('#download-format')!.click();
		await tick();
		await click(format, target.querySelector('[role="listbox"]')!);
		expect(target.querySelector('.downloader__filename')?.textContent).toContain(`media-01.${format} · ${format}`);
		await click('save');
		target.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
		await tick();
		expect(target.querySelector('.workflow__item .workflow__meta')?.textContent).toContain(`audio · ${format} · simulated`);
	}
	await click('mute');
	await click('settings');
	checkQuality('2160');
	expect(target.querySelector('.downloader__filename')?.textContent).toContain('media-01.mp4 · 2160p');
});
