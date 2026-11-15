import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import { createDialog, killDialog } from '../src/lib/state/dialogs';
import DialogHolder from '../src/lib/components/dialog/DialogHolder.svelte';

afterEach(() => {
	killDialog();
	vi.useRealTimers();
});

async function open(config: Parameters<typeof createDialog>[0], target?: HTMLElement) {
	flushSync(() => expect(createDialog(config, { target })).toBeUndefined());
	await tick();
	return document.querySelector<HTMLDialogElement>('dialog')!;
}

async function dismiss(dialog: HTMLDialogElement) {
	dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
	await vi.advanceTimersByTimeAsync(150);
	await tick();
}

it.each(['small', 'picker'] as const)('mounts %s without a holder, preserving the native backdrop', async (type) => {
	const dialog = await open({ id: type, type, title: 'Automatic', buttons: [{ label: 'Done' }] });
	expect(dialog.open).toBe(true);
	expect(dialog.classList.contains('managed')).toBe(false);
	expect(dialog.textContent).toContain('Automatic');
	const holder = mount(DialogHolder, { target: document.body });
	flushSync();
	expect(document.querySelectorAll('dialog')).toHaveLength(1);
	expect(document.querySelector('#dialog-backdrop')).toBeNull();
	await unmount(holder);
	expect(document.querySelectorAll('dialog')).toHaveLength(1);
});

it.each(['cancel', 'backdrop', 'button'])('animates normal %s dismissal and calls onClose once', async (method) => {
	vi.useFakeTimers();
	const onClose = vi.fn();
	const dialog = await open({ id: 'close', type: 'small', onClose, buttons: [{ label: 'Done' }] });
	if (method === 'cancel') dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
	if (method === 'backdrop') dialog.querySelector<HTMLElement>('#dialog-backdrop-close')!.click();
	if (method === 'button') dialog.querySelector('button')!.click();
	await tick();
	expect(dialog.isConnected).toBe(true);
	expect(onClose).not.toHaveBeenCalled();
	dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
	await vi.advanceTimersByTimeAsync(150);
	expect(dialog.isConnected).toBe(false);
	expect(onClose).toHaveBeenCalledTimes(1);
});

it('keeps non-dismissible dialogs open and enables timeout buttons before closing', async () => {
	vi.useFakeTimers();
	const dialog = await open({ id: 'timeout', type: 'small', dismissible: false, buttons: [{ label: 'Remove', timeout: 2000 }] });
	await dismiss(dialog);
	dialog.querySelector<HTMLElement>('#dialog-backdrop-close')!.click();
	expect(dialog.open).toBe(true);
	const button = dialog.querySelector('button')!;
	expect(button.disabled).toBe(true);
	await vi.advanceTimersByTimeAsync(2000);
	expect(button.disabled).toBe(false);
	button.click();
	await tick();
	await vi.advanceTimersByTimeAsync(150);
	expect(dialog.isConnected).toBe(false);
});

it('replaces even the same ID and matching kill bypasses callbacks and cancels close timers', async () => {
	vi.useFakeTimers();
	const onClose = vi.fn();
	const old = await open({ id: 'same', type: 'small', onClose });
	old.dispatchEvent(new Event('cancel', { cancelable: true }));
	const newer = await open({ id: 'same', type: 'picker', onClose });
	expect(old.isConnected).toBe(false);
	await vi.advanceTimersByTimeAsync(200);
	expect(newer.open).toBe(true);
	killDialog('other');
	expect(newer.isConnected).toBe(true);
	killDialog('same');
	expect(newer.isConnected).toBe(false);
	expect(onClose).not.toHaveBeenCalled();
});

it('cleans up before reentrant onClose opens a same-ID replacement', async () => {
	vi.useFakeTimers();
	const onClose = vi.fn(() => createDialog({ id: 'same', type: 'picker', title: 'Replacement' }));
	await dismiss(await open({ id: 'same', type: 'small', onClose }));
	expect(onClose).toHaveBeenCalledTimes(1);
	expect(document.querySelectorAll('dialog')).toHaveLength(1);
	expect(document.querySelector('dialog')!.textContent).toContain('Replacement');
});

it('cleans up even when consumer onClose throws', async () => {
	vi.useFakeTimers();
	const dialog = await open({ id: 'throws', type: 'small', onClose: () => { throw new Error('consumer'); } });
	dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
	expect(() => vi.advanceTimersByTime(150)).toThrow('consumer');
	expect(dialog.isConnected).toBe(false);
	await open({ id: 'next', type: 'picker' });
	expect(document.querySelectorAll('dialog')).toHaveLength(1);
});

it('an old pending action cannot close a same-ID replacement', async () => {
	vi.useFakeTimers();
	let resolve!: () => void;
	const action = new Promise<void>((done) => { resolve = done; });
	const old = await open({ id: 'same', type: 'small', buttons: [{ label: 'Wait', action: () => action }] });
	old.querySelector('button')!.click();
	const newer = await open({ id: 'same', type: 'small' });
	resolve();
	await tick();
	await vi.advanceTimersByTimeAsync(200);
	expect(newer.open).toBe(true);
	expect(newer.isConnected).toBe(true);
});

it('mounts into a custom themed target and removes only its own content', async () => {
	const target = document.createElement('section');
	target.style.setProperty('--loaf-text', 'rgb(12, 34, 56)');
	target.innerHTML = '<p>Keep me</p>';
	document.body.append(target);
	const dialog = await open({ id: 'theme', type: 'small' }, target);
	expect(dialog.parentElement).toBe(target);
	expect(dialog.closest('section')!.style.getPropertyValue('--loaf-text')).toBe('rgb(12, 34, 56)');
	killDialog();
	expect(target.innerHTML).toBe('<p>Keep me</p>');
});
