import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Workshop from '../src/routes/try-it-out/+page.svelte';
import Preview from '../src/routes/try-it-out/preview/+page.svelte';
import { registerFlavor, unregisterFlavor } from '../src/lib/state/flavor-registry';
import * as flavorRegistry from '../src/lib/state/flavor-registry.js';
import { flavor } from '../src/lib/state/flavors';

beforeEach(() => vi.stubGlobal('ResizeObserver', class {
	observe() {}
	disconnect() {}
}));
afterEach(() => vi.unstubAllGlobals());

it('shows only the current parent draft in the full preview picker', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	const apply = vi.spyOn(flavor, 'set');
	const register = vi.spyOn(flavorRegistry, 'registerFlavor');
	let instance: ReturnType<typeof mount>;
	vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
	flushSync(() => { instance = mount(Preview, { target }); });
	try {
		await tick();
		const rows = () => [...target.querySelectorAll<HTMLButtonElement>('.flavor-picker__row')];
		expect(rows()).toHaveLength(0);
		const sendDraft = (name: string) => window.dispatchEvent(new MessageEvent('message', {
			origin: location.origin,
			source: window.parent,
			data: { type: 'loafkit-preview', preview: 'tasks', draft: {
				name, description: `${name} preview`, iconSrc: '', isDark: true,
				cssVariables: { '--loaf-surface': '#111111', '--loaf-text': '#ffffff' }
			} }
		}));
		sendDraft('Current draft');
		await tick();
		expect(rows().map((row) => row.getAttribute('aria-label'))).toEqual(['Select Current draft flavor']);
		expect(rows()[0].getAttribute('aria-pressed')).toBe('true');
		rows()[0].click();
		await tick();
		expect(apply).not.toHaveBeenCalled();
		expect(register).not.toHaveBeenCalled();
		sendDraft('Updated draft');
		await tick();
		expect(rows().map((row) => row.getAttribute('aria-label'))).toEqual(['Select Updated draft flavor']);
		expect(rows()[0].getAttribute('aria-pressed')).toBe('true');
	} finally {
		await unmount(instance!);
		target.remove();
	}
});

it('targets only ordinary external preview clicks at the top-level tab and cleans up', async () => {
	vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => { instance = mount(Preview, { target }); });
	await tick();
	const link = document.createElement('a');
	link.innerHTML = '<span>Controlled destination</span>';
	target.querySelector('main')!.append(link);
	let observedTarget: string | null = null;
	const observe = (event: MouseEvent) => {
		observedTarget = link.getAttribute('target');
		event.preventDefault(); // jsdom does not implement browser navigation.
	};
	window.addEventListener('click', observe);
	const click = (options: MouseEventInit = {}) => {
		observedTarget = null;
		link.firstElementChild!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...options }));
		return observedTarget;
	};
	try {
		link.href = 'https://preview-destination.invalid/';
		expect(click()).toBe('_top');
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(link.hasAttribute('target')).toBe(false);
		for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
			expect(click(options)).toBeNull();
		}
		for (const explicitTarget of ['_blank', '_self', '_parent', 'named-preview', '']) {
			link.setAttribute('target', explicitTarget);
			expect(click()).toBe(explicitTarget);
		}
		link.removeAttribute('target');
		link.setAttribute('download', '');
		expect(click()).toBeNull();
		link.removeAttribute('download');
		const prevent = (event: Event) => event.preventDefault();
		link.addEventListener('click', prevent);
		expect(click()).toBeNull();
		link.removeEventListener('click', prevent);
		for (const href of ['/try-it-out/preview/', '#local-tab', 'mailto:hello@example.invalid']) {
			link.href = href;
			expect(click()).toBeNull();
		}
		await unmount(instance!);
		link.href = 'https://preview-destination.invalid/';
		document.body.append(link);
		expect(click()).toBeNull();
	} finally {
		window.removeEventListener('click', observe);
		link.remove();
		target.remove();
	}
});

it.each([false, true])('mounts with the registered palette before saved draft restoration (saved=%s)', async (saved) => {
	unregisterFlavor('rain');
	const previousDraft = localStorage.getItem('loafkit-workshop-v1');
	localStorage.removeItem('loafkit-workshop-v1');
	const cssVariables = Object.fromEntries([
		'surface', 'surface-secondary', 'text', 'text-on-accent', 'accent',
		'accent-secondary', 'success', 'warning', 'error', 'nav-bg',
		'nav-highlight', 'nav-active-highlight'
	].map((key) => [`--loaf-${key}`, '#123456']));
	registerFlavor({
		name: 'skypiea',
		description: 'Base flavor',
		iconSrc: '/favicon.png',
		isDark: false,
		cssVariables
	});
	if (saved) localStorage.setItem('loafkit-workshop-v1', JSON.stringify({
		version: 1, base: 'rain', preview: 'chat', navbar: false,
		draft: { name: 'My saved palette', description: 'Keep my colors', iconSrc: '/saved.png',
			isDark: true, cssVariables: { ...cssVariables, '--loaf-accent': '#abcdef' } }
	}));
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => { instance = mount(Workshop, { target }); });
	try {
		expect(target.querySelector('#draft-name')).not.toBeNull();
		expect(target.querySelectorAll('.workshop__colors .color-picker__trigger')).toHaveLength(11);
		expect(target.querySelector('#draft-loaf-accent')?.textContent?.toLowerCase()).toContain(saved ? '#abcdef' : '#123456');
		expect(target.querySelector<HTMLInputElement>('#draft-name')?.value).toBe(saved ? 'My saved palette' : 'My flavor');
		const persisted = JSON.parse(localStorage.getItem('loafkit-workshop-v1')!);
		expect(persisted.base).toBe('skypiea');
		expect(persisted.draft.cssVariables['--loaf-accent']).toBe(saved ? '#abcdef' : '#123456');
		if (saved) {
			expect(persisted.preview).toBe('chat');
			expect(persisted.navbar).toBe(false);
			expect(persisted.draft.isDark).toBe(true);
		}
		target.querySelector<HTMLAnchorElement>('.workshop__workflow a[role="tab"]')!.click();
		await tick();
		expect(target.querySelector('.workshop__workflow a[role="tab"]')?.getAttribute('aria-selected')).toBe('true');
		target.querySelector<HTMLButtonElement>('#draft-loaf-accent')!.click();
		await tick();
		expect(target.querySelector('#draft-loaf-accent')?.getAttribute('aria-expanded')).toBe('true');
	} finally {
		await unmount(instance!);
		target.remove();
		unregisterFlavor('skypiea');
		if (previousDraft === null) localStorage.removeItem('loafkit-workshop-v1');
		else localStorage.setItem('loafkit-workshop-v1', previousDraft);
	}
});

it('previews selected flavors even when one palette value is invalid', async () => {
	const previousDraft = localStorage.getItem('loafkit-workshop-v1');
	localStorage.removeItem('loafkit-workshop-v1');
	const cssVariables = Object.fromEntries([
		'surface', 'surface-secondary', 'text', 'text-on-accent', 'accent',
		'accent-secondary', 'success', 'warning', 'error', 'nav-bg',
		'nav-highlight', 'nav-active-highlight'
	].map((key) => [`--loaf-${key}`, '#123456']));
	registerFlavor({ name: 'skypiea', description: '', iconSrc: '', isDark: false, cssVariables });
	registerFlavor({ name: 'elbaf', description: '', iconSrc: '', isDark: false,
		cssVariables: { ...cssVariables, '--loaf-nav-active-highlight': '#0000000' } });
	registerFlavor({ name: 'rain', description: '', iconSrc: '', isDark: true,
		cssVariables: { ...cssVariables, '--loaf-accent': '#abcdef' } });
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => { instance = mount(Workshop, { target }); });
	try {
		await tick();
		const frame = target.querySelector('iframe')!;
		const postMessage = vi.spyOn(frame.contentWindow!, 'postMessage');
		window.dispatchEvent(new MessageEvent('message', {
			origin: location.origin, source: frame.contentWindow,
			data: { type: 'loafkit-preview-ready' }
		}));
		for (const name of ['elbaf', 'rain']) {
			target.querySelector<HTMLButtonElement>(`[aria-label="Select ${name} flavor"]`)!.click();
			await tick();
			const persisted = JSON.parse(localStorage.getItem('loafkit-workshop-v1')!);
			expect(persisted.base).toBe(name);
			expect(persisted.draft.cssVariables['--loaf-surface']).toBe(cssVariables['--loaf-surface']);
			expect(postMessage).toHaveBeenLastCalledWith(expect.objectContaining({
			type: 'loafkit-preview', draft: expect.objectContaining({ name: 'My flavor' })
			}), location.origin);
		}
	} finally {
		await unmount(instance!);
		target.remove();
		unregisterFlavor('elbaf');
		unregisterFlavor('rain');
		unregisterFlavor('skypiea');
		if (previousDraft === null) localStorage.removeItem('loafkit-workshop-v1');
		else localStorage.setItem('loafkit-workshop-v1', previousDraft);
	}
});

it.each(['oklch(62% 0.2 250)', 'not a CSS color'])('allows supplied palette values through setup and export: %s', async (color) => {
	const previousDraft = localStorage.getItem('loafkit-workshop-v1');
	localStorage.removeItem('loafkit-workshop-v1');
	const cssVariables = Object.fromEntries([
		'surface', 'surface-secondary', 'text', 'text-on-accent', 'accent',
		'accent-secondary', 'success', 'warning', 'error', 'nav-bg',
		'nav-highlight', 'nav-active-highlight'
	].map((key) => [`--loaf-${key}`, '#123456']));
	cssVariables['--loaf-accent'] = color;
	registerFlavor({ name: 'skypiea', description: '', iconSrc: '', isDark: false, cssVariables });
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => { instance = mount(Workshop, { target }); });
	try {
		await tick();
		const buttons = [...target.querySelectorAll<HTMLButtonElement>('.workshop__actions button')];
		expect(buttons).toHaveLength(2);
		expect(buttons.every((button) => !button.disabled)).toBe(true);
		expect(target.textContent).not.toContain('six-digit hex');
		expect(JSON.parse(localStorage.getItem('loafkit-workshop-v1')!).draft.cssVariables['--loaf-accent']).toBe(color);
		buttons[0].click();
		await tick();
		expect(target.querySelector('#dialog-theme-setup')).not.toBeNull();
		expect(target.querySelector('.steps--focused')).not.toBeNull();
		expect(target.querySelectorAll('.steps__buttons button')).toHaveLength(4);
		expect(target.textContent).toContain('Create a SvelteKit app');
		expect(target.textContent).toContain('registerFlavor');
		const name = target.querySelector<HTMLInputElement>('#draft-name')!;
		name.value = '   ';
		name.dispatchEvent(new Event('input', { bubbles: true }));
		await tick();
		expect(target.querySelector<HTMLButtonElement>('.workshop__actions button')!.disabled).toBe(true);
	} finally {
		await unmount(instance!);
		target.remove();
		unregisterFlavor('skypiea');
		if (previousDraft === null) localStorage.removeItem('loafkit-workshop-v1');
		else localStorage.setItem('loafkit-workshop-v1', previousDraft);
	}
});
