import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mount, tick, unmount } from 'svelte';
import ToastRenderer from './fixtures/toast-renderer.svelte';
import { get } from 'svelte/store';
import {
	createToast,
	createToaster,
	toastEntries,
	type ToastController,
	type ToastPosition
} from '../src/lib/state/toasts';

const controllers: ToastController[] = [];
const make = (options: Parameters<typeof createToaster>[0] = {}) => {
	const controller = createToaster(options);
	controllers.push(controller);
	return controller;
};
beforeEach(() => {
	vi.useFakeTimers();
	Object.defineProperty(Element.prototype, 'getAnimations', {
		configurable: true,
		value: () => []
	});
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener() {},
		removeEventListener() {}
	}));
});

afterEach(async () => {
	createToast.remove();
	controllers.splice(0).forEach((controller) => controller.destroy());
	await tick();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

it('announces after mounting, expires without a button and retains exiting entries until removal', async () => {
	const dismiss = createToast.success('note saved.');
	await tick();
	await tick();
	const region = document.querySelector('[aria-live="polite"]')!;
	expect(region.getAttribute('aria-atomic')).toBe('true');
	expect(region.textContent).toContain('note saved.');
	expect(document.querySelector('.toasts__item button')).toBeNull();
	await vi.advanceTimersByTimeAsync(2000);
	expect(get(toastEntries)[0].visible).toBe(false);
	expect(document.querySelector('.toasts__item--exit')).not.toBeNull();
	dismiss();
	dismiss();
	await vi.advanceTimersByTimeAsync(240);
	await tick();
	expect(get(toastEntries)).toHaveLength(0);
	expect(document.querySelector('.toasts__item')).toBeNull();
});

it('can dismiss before the first render without leaving a pending notification', async () => {
	const handle = createToast('canceled feedback.');
	handle();
	handle.remove();
	await tick();
	await tick();
	expect(document.querySelectorAll('.toasts__item')).toHaveLength(0);
});

it('does not steal focus and returns focus to the trigger after the last dismissal', async () => {
	const trigger = document.createElement('button');
	document.body.append(trigger);
	trigger.focus();
	createToast('saved.', { dismissible: true });
	await tick();
	await tick();
	expect(document.activeElement).toBe(trigger);
	const dismiss = document.querySelector<HTMLButtonElement>('.toasts__item button')!;
	dismiss.focus();
	dismiss.click();
	await tick();
	expect(document.activeElement).toBe(trigger);
	trigger.remove();
});

it('renders message text without interpreting markup', async () => {
	createToast('<img src=x onerror=alert(1)>');
	await tick();
	await tick();
	expect(document.querySelector('.toasts__item img')).toBeNull();
	expect(document.querySelector('.toasts__item p')?.textContent).toContain('<img');
});

it('defaults new controllers and shared toasts to top-center while honoring explicit positions', async () => {
	const toast = make();
	toast.show('controller default');
	toast.show('per-toast override', { position: 'bottom-left' });
	await tick();
	expect(get(toast.entries).map((entry) => entry.position)).toEqual(['top-center', 'bottom-left']);
	const positioned = make({ position: 'bottom-right' });
	positioned.show('controller position');
	expect(get(positioned.entries)[0].position).toBe('bottom-right');

	createToast('shared default');
	await tick();
	expect(get(toastEntries).at(-1)?.position).toBe('top-center');
});

it.each(['success', 'error', 'loading'] as const)(
	'renders a decorative Hugeicons component for %s',
	async (type) => {
		const toast = make();
		toast.show('note status', { type });
		await tick();
		const icon = document.querySelector('.toasts__icon')!;
		expect(icon.getAttribute('aria-hidden')).toBe('true');
		expect(icon.querySelector('svg')).not.toBeNull();
		expect(icon.textContent).toBe('');
		expect(icon.classList.contains('toasts__icon--loading')).toBe(type === 'loading');
		toast.show('custom text icon', { id: get(toast.entries)[0].id, icon: 'ok' });
		await tick();
		expect(document.querySelector('.toasts__icon')?.textContent).toBe('ok');
		toast.show('no icon', { id: get(toast.entries)[0].id, icon: null });
		await tick();
		expect(document.querySelector('.toasts__icon')).toBeNull();
	}
);

it('merges global, type and own options; stable IDs update once and cancel a pending exit', async () => {
	const toast = make({ toastOptions: { duration: 900, icon: 'a', success: { duration: 700 } } });
	const handle = toast.success('first', { id: 'save', duration: 100, removeDelay: 400 });
	expect(get(toast.entries)[0]).toMatchObject({ duration: 100, icon: 'a' });
	await vi.advanceTimersByTimeAsync(100);
	expect(get(toast.entries)[0].visible).toBe(false);
	handle.update('second', { duration: 600 });
	await vi.advanceTimersByTimeAsync(400);
	expect(get(toast.entries)).toHaveLength(1);
	expect(get(toast.entries)[0]).toMatchObject({ message: 'second', visible: true });
	toast.success('third', { id: 'save' });
	expect(get(toast.entries)).toHaveLength(1);
	toast.success('type default');
	expect(get(toast.entries)[1].duration).toBe(700);
	toast.show('global default');
	expect(get(toast.entries)[2].duration).toBe(900);
});

it('keeps persistent messages dismissible and isolates remove/dismiss one and all', async () => {
	const a = make();
	const b = make();
	a.loading('working', { id: 'same', dismissible: false });
	b.show('other', { id: 'same', duration: Infinity });
	expect(get(a.entries)[0].dismissible).toBe(true);
	await vi.advanceTimersByTimeAsync(60000);
	expect(get(a.entries)[0].visible).toBe(true);
	a.dismiss();
	expect(get(a.entries)[0].visible).toBe(false);
	expect(get(b.entries)[0].visible).toBe(true);
	a.remove();
	expect(get(a.entries)).toEqual([]);
	b.remove('missing');
	expect(get(b.entries)).toHaveLength(1);
	b.remove('same');
	expect(get(b.entries)).toEqual([]);
});

it('pauses remaining time across overlapping hover, focus and window blur', async () => {
	const toast = make();
	toast.show('reading', { duration: 1000 });
	await tick();
	await vi.advanceTimersByTimeAsync(400);
	document.querySelector('.toasts--top-center')!.dispatchEvent(new MouseEvent('mouseenter'));
	window.dispatchEvent(new Event('blur'));
	await vi.advanceTimersByTimeAsync(5000);
	document.querySelector('.toasts--top-center')!.dispatchEvent(new MouseEvent('mouseleave'));
	await vi.advanceTimersByTimeAsync(5000);
	expect(get(toast.entries)[0].visible).toBe(true);
	window.dispatchEvent(new Event('focus'));
	await vi.advanceTimersByTimeAsync(599);
	expect(get(toast.entries)[0].visible).toBe(true);
	await vi.advanceTimersByTimeAsync(1);
	expect(get(toast.entries)[0].visible).toBe(false);
});

it('updates promises in place with dynamic results, phase options and propagated errors', async () => {
	const toast = make({ autoMount: false });
	let resolve!: (value: { name: string }) => void;
	const result = toast.promise(
		new Promise<{ name: string }>((done) => (resolve = done)),
		{
			loading: 'saving',
			success: (value) => `${value.name} saved`,
			error: (error) => String(error)
		},
		{ id: 'promise', loading: { duration: Infinity, icon: 'wait' }, success: { duration: 200 } }
	);
	expect(get(toast.entries)[0].type).toBe('loading');
	resolve({ name: 'note' });
	await expect(result).resolves.toEqual({ name: 'note' });
	expect(get(toast.entries)).toHaveLength(1);
	expect(get(toast.entries)[0]).toMatchObject({
		message: 'note saved',
		type: 'success',
		duration: 200
	});
	expect(get(toast.entries)[0].icon).toBeUndefined();
	await expect(
		toast.promise(
			() => {
				throw new Error('offline');
			},
			{
				loading: 'saving',
				success: 'saved',
				error: (error) => (error as Error).message
			}
		)
	).rejects.toThrow('offline');
	expect(get(toast.entries)[1]).toMatchObject({
		type: 'error',
		message: 'offline',
		duration: 4000
	});
});

it('does not resurrect removed, dismissed, superseded or destroyed promise toasts', async () => {
	for (const action of ['remove', 'dismiss', 'update', 'destroy']) {
		const toast = make({ autoMount: false });
		let resolve!: (value: string) => void;
		const pending = toast.promise(
			new Promise<string>((done) => (resolve = done)),
			{ loading: 'wait', success: 'done', error: 'failed' },
			{ id: 'task' }
		);
		if (action === 'update') toast.show('newer', { id: 'task' });
		else if (action === 'destroy') toast.destroy();
		else toast[action as 'remove' | 'dismiss']('task');
		resolve('result');
		await pending;
		expect(get(toast.entries).some((entry) => entry.message === 'done')).toBe(false);
	}
});

it('renders all placements, reverses order and applies spacing, icon themes and announcement overrides', async () => {
	const toast = make({ spacing: 18, reverseOrder: true });
	const positions: ToastPosition[] = [
		'top-left',
		'top-center',
		'top-right',
		'bottom-left',
		'bottom-center',
		'bottom-right'
	];
	positions.forEach((position) =>
		toast.error(position, {
			position,
			icon: '!',
			iconTheme: { primary: 'red', secondary: 'white' },
			ariaProps: { role: 'alert', 'aria-live': 'assertive' }
		})
	);
	toast.show('silent', { ariaProps: { 'aria-live': 'off' } });
	await tick();
	await tick();
	expect(document.querySelectorAll('.toasts__item')).toHaveLength(7);
	expect(document.querySelector('.toasts--top-left')?.getAttribute('style')).toContain('18px');
	expect(document.querySelector('.toasts__icon')?.getAttribute('style')).toContain('red');
	expect(document.querySelector('[role="alert"]')?.textContent).toContain('top-left');
	expect(document.querySelector('[role="status"]')?.textContent).not.toContain('silent');
	expect(document.querySelector('.toasts--bottom-right .toasts__content')?.textContent).toContain(
		'bottom-right'
	);
});

it('cleans timers and listeners on destroy', async () => {
	const toast = make({ autoMount: false });
	toast.show('pending');
	expect(vi.getTimerCount()).toBeGreaterThan(0);
	toast.destroy();
	expect(vi.getTimerCount()).toBe(0);
	expect(() => toast.show('late')).toThrow('destroyed');
});

it('reconfigures the displayed stack without replacing its host, IDs, overrides or countdowns', async () => {
	const toast = make();
	const inherited = toast.show('main stack', { duration: 1000 });
	toast.show('explicit placement', { position: 'top-right', duration: Infinity });
	await tick();
	const host = document.querySelector('[data-toaster-id]')!.parentElement;
	await vi.advanceTimersByTimeAsync(400);
	toast.configure({ position: 'top-left', spacing: 24 });
	await tick();
	expect(get(toast.entries).find((entry) => entry.id === inherited.id)).toMatchObject({
		position: 'top-left',
		visible: true
	});
	expect(get(toast.entries)[1].position).toBe('top-right');
	expect(document.querySelector('.toasts--top-left')?.parentElement).toBe(host);
	expect(document.querySelector('.toasts--top-left')?.getAttribute('style')).toContain('24px');
	toast.show('next main toast');
	expect(get(toast.entries)[2].position).toBe('top-left');
	await vi.advanceTimersByTimeAsync(600);
	expect(get(toast.entries).find((entry) => entry.id === inherited.id)?.visible).toBe(false);
});

it('supports rich snippets, custom icons and a custom renderer without duplicate live regions', async () => {
	const toast = make({ autoMount: false });
	const instance = mount(ToastRenderer, { target: document.body, props: { toaster: toast } });
	await tick();
	(document.querySelector('button') as HTMLButtonElement).click();
	await tick();
	await tick();
	expect(document.querySelector('[data-custom-icon] svg')).not.toBeNull();
	expect(document.querySelector('.toasts__item strong')?.textContent).toBe('garden-notes');
	expect(document.querySelector('.toasts__content')?.getAttribute('aria-live')).toBeNull();
	expect(document.querySelector('[role="status"]')?.textContent).toContain(
		'garden-notes is ready.'
	);
	await unmount(instance);
	toast.remove();
	const custom = mount(ToastRenderer, {
		target: document.body,
		props: { toaster: toast, customRenderer: true }
	});
	await tick();
	(document.querySelector('button') as HTMLButtonElement).click();
	await tick();
	expect(document.querySelector('[data-custom-renderer] strong')?.textContent).toBe('garden-notes');
	expect(document.querySelector('.toasts__item--custom')).not.toBeNull();
	await unmount(custom);
});

it('creates controllers during SSR without touching browser globals or leaking entries', () => {
	vi.stubGlobal('document', undefined);
	const toast = createToaster({ autoMount: false });
	expect(get(toast.entries)).toEqual([]);
	expect(() => toast.show('server')).toThrow('browser-only');
	expect(get(toast.entries)).toEqual([]);
	toast.destroy();
	vi.unstubAllGlobals();
});

it('does not move focus from another controller with the same toast ID', async () => {
	const a = make();
	const b = make();
	a.show('first', { id: 'same', duration: Infinity });
	b.show('second', { id: 'same', duration: Infinity });
	await tick();
	const button = document.querySelector<HTMLButtonElement>(`[data-toaster-id="${b.id}"] button`)!;
	button.focus();
	a.dismiss('same');
	expect(document.activeElement).toBe(button);
});

it('uses each built-in duration and pauses the countdown while a dismiss button has focus', async () => {
	const toast = make();
	for (const [type, duration] of Object.entries({
		blank: 4000,
		success: 2000,
		error: 4000,
		loading: Infinity,
		custom: 4000
	})) {
		toast.show(type, { type: type as 'blank' | 'success' | 'error' | 'loading' | 'custom' });
		expect(get(toast.entries).at(-1)?.duration).toBe(duration);
	}
	toast.remove();
	toast.show('reading', { duration: 100, dismissible: true });
	await tick();
	const button = document.querySelector<HTMLButtonElement>('.toasts__item button')!;
	button.focus();
	await vi.advanceTimersByTimeAsync(200);
	expect(get(toast.entries)[0].visible).toBe(true);
	button.blur();
	await vi.advanceTimersByTimeAsync(100);
	expect(get(toast.entries)[0].visible).toBe(false);
});
