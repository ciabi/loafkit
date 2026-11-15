import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Fixture from './fixtures/dialog-binding.svelte';

let instance: ReturnType<typeof mount>;
afterEach(async () => {
	if (instance) await unmount(instance);
	vi.useRealTimers();
});

function click(text: string) {
	const button = [...document.querySelectorAll('button')].find(b => b.textContent === text)!;
	flushSync(() => button.click());
}

it.each(['small', 'picker', 'container'] as const)('%s supports mounted binding, every close route and repeated opens', async kind => {
	vi.useFakeTimers();
	const onClose = vi.fn();
	instance = mount(Fixture, { target: document.body, props: { kind, onClose } });
	flushSync();
	const dialog = document.querySelector('dialog')!;
	expect(dialog.open).toBe(false);
	expect(document.querySelector('output')!.textContent).toBe('false');
	const draft = dialog.querySelector('input')!;
	draft.value = 'Keep this';
	const routes = ['cancel', 'backdrop', 'Parent close', 'Bound close', ...(kind === 'container' ? [] : ['Done'])];
	for (const [index, route] of routes.entries()) {
		click('Open');
		await tick();
		expect(dialog.open).toBe(true);
		if (route === 'cancel') dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		else if (route === 'backdrop') dialog.querySelector<HTMLElement>('#dialog-backdrop-close')!.click();
		else click(route);
		await Promise.resolve();
		await tick();
		expect(document.querySelector('output')!.textContent, route).toBe('false');
		expect(dialog.open).toBe(true);
		expect(dialog.classList.contains('closing')).toBe(true);
		expect(onClose).toHaveBeenCalledTimes(index);
		dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		await vi.advanceTimersByTimeAsync(150);
		expect(dialog.open).toBe(false);
		expect(onClose).toHaveBeenCalledTimes(index + 1);
		expect(draft.value).toBe('Keep this');
	}
});

it.each(['small', 'picker'] as const)('%s reopens without callbacks, cancels exit and restarts countdowns', async kind => {
	vi.useFakeTimers();
	instance = mount(Fixture, { target: document.body, props: { kind } });
	flushSync();
	const dialog = document.querySelector('dialog')!;
	for (let cycle = 0; cycle < 3; cycle++) {
		click('Open');
		await tick();
		const wait = [...dialog.querySelectorAll('button')].find(b => b.textContent!.startsWith('Wait'))!;
		expect(wait.textContent).toBe('Wait (2)');
		expect(wait.disabled).toBe(true);
		await vi.advanceTimersByTimeAsync(1000);
		expect(wait.textContent).toBe('Wait (1)');
		click('Parent close');
		await vi.advanceTimersByTimeAsync(150);
		const text = wait.textContent;
		await vi.advanceTimersByTimeAsync(3000);
		expect(wait.textContent).toBe(text);
	}
	click('Open');
	await tick();
	click('Bound close');
	await vi.advanceTimersByTimeAsync(50);
	click('Open');
	await vi.advanceTimersByTimeAsync(200);
	expect(dialog.open).toBe(true);
	expect(dialog.classList.contains('closing')).toBe(false);
	expect(document.querySelector('output')!.textContent).toBe('true');
	await vi.advanceTimersByTimeAsync(2000);
	expect([...dialog.querySelectorAll('button')].find(b => b.textContent === 'Wait')!.disabled).toBe(false);
});

it.each(['small', 'picker', 'container'] as const)('%s blocks dismissal but accepts parent close and cancels interrupted callbacks', async kind => {
	vi.useFakeTimers();
	const onClose = vi.fn();
	instance = mount(Fixture, { target: document.body, props: { kind, onClose, dismissible: false } });
	flushSync();
	click('Open');
	await tick();
	const dialog = document.querySelector('dialog')!;
	dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
	dialog.querySelector<HTMLElement>('#dialog-backdrop-close')!.click();
	await vi.advanceTimersByTimeAsync(200);
	expect(document.querySelector('output')!.textContent).toBe('true');
	click('Parent close');
	await vi.advanceTimersByTimeAsync(50);
	click('Open');
	await vi.advanceTimersByTimeAsync(200);
	expect(dialog.open).toBe(true);
	expect(onClose).not.toHaveBeenCalled();
	click('Bound close');
	await vi.advanceTimersByTimeAsync(150);
	expect(dialog.open).toBe(false);
	expect(onClose).toHaveBeenCalledTimes(1);
});
