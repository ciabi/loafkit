import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Codeblock from '../src/lib/components/misc/Codeblock.svelte';
import ColorPicker from '../src/lib/components/inputs-and-buttons/ColorPicker.svelte';
import { createToast } from '../src/lib/state/toasts';

vi.mock('../src/lib/state/toasts', () => ({ createToast: vi.fn() }));
vi.mock('../src/lib/state/shiki', () => ({ highlightCode: vi.fn(async () => '') }));
let instance: ReturnType<typeof mount>;
const writeText = vi.fn();
beforeEach(() => {
	vi.clearAllMocks();
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			disconnect() {}
		}
	);
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener() {},
		removeEventListener() {}
	}));
});
afterEach(async () => {
	if (instance) await unmount(instance);
	vi.unstubAllGlobals();
});

it.each([true, false])('Codeblock reports one copy outcome (success: %s)', async (success) => {
	if (success) writeText.mockResolvedValueOnce(undefined);
	else writeText.mockRejectedValueOnce(new Error('denied'));
	vi.spyOn(console, 'error').mockImplementation(() => {});
	flushSync(() => {
		instance = mount(Codeblock, { target: document.body, props: { code: 'const note = 1;' } });
	});
	const copyButton = document.querySelector<HTMLButtonElement>('button[aria-label="Copy code"]');
	expect(copyButton).not.toBeNull();
	copyButton!.click();
	await tick();
	await tick();
	expect(writeText).toHaveBeenCalledWith('const note = 1;');
	expect(createToast).toHaveBeenCalledExactlyOnceWith(
		success ? 'code copied.' : 'could not copy the code. select it and copy it yourself.',
		success
			? { type: 'success', duration: 2000, id: 'code-copy' }
			: { type: 'error', duration: Infinity, id: 'code-copy' }
	);
	expect(copyButton!.classList.contains('copy-btn--success')).toBe(success);
	expect(document.querySelector('[role="alert"], [role="status"]')).toBeNull();
	vi.restoreAllMocks();
});

it.each([true, false])(
	'ColorPicker reports one copy outcome without replacing field feedback (success: %s)',
	async (success) => {
		if (success) writeText.mockResolvedValueOnce(undefined);
		else writeText.mockRejectedValueOnce(new Error('denied'));
		flushSync(() => {
			instance = mount(ColorPicker, {
				target: document.body,
				props: { id: 'toast-color', value: '#4273FA' }
			});
		});
		document.querySelector<HTMLButtonElement>('#toast-color')!.click();
		await tick();
		const copyButton = document.querySelector<HTMLButtonElement>('button[aria-label="Copy color"]');
		expect(copyButton).not.toBeNull();
		copyButton!.click();
		await tick();
		await tick();
		expect(writeText).toHaveBeenCalledWith('#4273FA');
		expect(createToast).toHaveBeenCalledExactlyOnceWith(
			success
				? '#4273FA copied.'
				: 'could not copy the color. select the hex value and copy it yourself.',
			success
				? { type: 'success', duration: 2000, id: 'color-copy' }
				: { type: 'error', duration: Infinity, id: 'color-copy' }
		);
		expect(copyButton!.classList.contains('color-picker__copy--success')).toBe(success);
		expect(document.querySelector('.color-picker__status')?.textContent).toBe('');
	}
);
