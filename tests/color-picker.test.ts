import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import ColorPicker from '../src/lib/components/inputs-and-buttons/ColorPicker.svelte';

const instances: ReturnType<typeof mount>[] = [];
let resizePanel: () => void;
beforeEach(() => {
	vi.stubGlobal('ResizeObserver', class {
		constructor(callback: () => void) { resizePanel = callback; }
		observe() {}
		disconnect() {}
	});
});
afterEach(async () => {
	for (const instance of instances.splice(0)) await unmount(instance);
	vi.unstubAllGlobals();
});

it('reanchors above the trigger when the panel shrinks to HEX and grows to Picker', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	flushSync(() => instances.push(mount(ColorPicker, { target, props: { id: 'resize-accent' } })));
	const trigger = target.querySelector<HTMLButtonElement>('#resize-accent')!;
	trigger.click();
	await tick();
	await tick();
	const panel = target.querySelector<HTMLElement>('#resize-accent__popover')!;
	vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({ top: 650, bottom: 700, left: 20 } as DOMRect);
	vi.stubGlobal('innerHeight', 800);
	Object.defineProperty(panel, 'offsetHeight', {
		get: () => target.querySelector('.color-picker__plane') ? 440 : 245
	});
	resizePanel();
	await tick();
	expect(panel.style.top).toBe('202px');
	for (const [mode, top] of [['RGB', '397px'], ['Picker', '202px']]) {
		target.querySelector<HTMLButtonElement>('#resize-accent-format')!.click();
		await tick();
		[...target.querySelectorAll<HTMLButtonElement>('[role="option"]')]
			.find((option) => option.textContent?.trim() === mode)!.click();
		await tick();
		resizePanel();
		await tick();
		expect(panel.style.top).toBe(top);
		if (mode === 'RGB') expect(target.querySelector('.color-picker__channels')).not.toBeNull();
	}
});

it('keeps the last valid bound value while an incomplete hex draft is visible', async () => {
	const form = document.createElement('form');
	document.body.append(form);
	const changes: string[] = [];
	flushSync(() => instances.push(mount(ColorPicker, {
		target: form,
		props: { id: 'test-accent', value: '#7654CD', name: 'accent', onValueChange: (value) => changes.push(value) }
	})));

	const trigger = form.querySelector<HTMLButtonElement>('#test-accent')!;
	trigger.click();
	await tick();
	await tick();
	const hex = form.querySelector<HTMLInputElement>('#test-accent-hex')!;
	hex.value = '#12';
	hex.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(hex.getAttribute('aria-invalid')).toBe('true');
	expect(form.querySelector('.color-picker__error')?.textContent).toContain('six hexadecimal digits');
	expect(trigger.querySelector('.color-picker__trigger-value')?.textContent).toBe('#7654CD');
	expect(new FormData(form).get('accent')).toBe('#7654CD');
	expect(changes).toEqual([]);

	hex.value = '#123456';
	hex.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(trigger.querySelector('.color-picker__trigger-value')?.textContent).toBe('#123456');
	expect(new FormData(form).get('accent')).toBe('#123456');
	expect(changes).toEqual(['#123456']);

	hex.value = '#12';
	hex.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(hex.value).toBe('#12');
	expect(hex.getAttribute('aria-invalid')).toBe('true');
	expect(trigger.querySelector('.color-picker__trigger-value')?.textContent).toBe('#123456');
});

it('closes with Escape and restores focus to the trigger', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	flushSync(() => instances.push(mount(ColorPicker, { target, props: { id: 'escape-accent', value: '#123456' } })));
	const trigger = target.querySelector<HTMLButtonElement>('#escape-accent')!;
	trigger.click();
	await tick();
	await tick();
	document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
	await tick();
	expect(trigger.getAttribute('aria-expanded')).toBe('false');
	expect(document.activeElement).toBe(trigger);
});

it('switches channel formats and commits an edited RGB value', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	const changes: string[] = [];
	flushSync(() => instances.push(mount(ColorPicker, {
		target,
		props: { id: 'format-accent', value: '#7654CD', onValueChange: (value) => changes.push(value) }
	})));
	target.querySelector<HTMLButtonElement>('#format-accent')!.click();
	await tick();
	expect(target.querySelector('.color-picker__plane')).not.toBeNull();
	expect(target.querySelectorAll('.color-picker__hue input[type="range"]')).toHaveLength(1);
	target.querySelector<HTMLButtonElement>('#format-accent-format')!.click();
	await tick();
	[...target.querySelectorAll<HTMLButtonElement>('[role="option"]')]
		.find((option) => option.textContent?.trim() === 'RGB')!
		.click();
	await tick();
	expect(target.querySelector('.color-picker__plane')).toBeNull();
	expect(target.querySelector('.color-picker__hue')).toBeNull();
	expect(target.querySelectorAll('.color-picker__channels input[type="range"]')).toHaveLength(3);
	expect(target.querySelectorAll('.color-picker__channels input[type="number"]')).toHaveLength(3);
	const redSlider = target.querySelector<HTMLInputElement>('.color-picker__channels input[type="range"]')!;
	const red = target.querySelector<HTMLInputElement>('.color-picker__channels .slider__number')!;
	expect(red.min).toBe('0');
	expect(red.max).toBe('255');
	expect(red.step).toBe('1');
	red.value = '';
	red.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(red.value).toBe('');
	expect(target.querySelector('.color-picker__trigger-value')?.textContent).toBe('#7654CD');
	red.value = '255';
	red.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(target.querySelectorAll('.color-picker__channels input[type="number"]')).toHaveLength(3);
	expect(target.querySelector('.color-picker__trigger-value')?.textContent).toBe('#FF54CD');
	expect(redSlider.value).toBe('255');
	expect([...target.querySelectorAll<HTMLInputElement>('.color-picker__channels input[type="range"]')].map((input) => input.value)).toEqual(['255', '84', '205']);
	expect([...target.querySelectorAll<HTMLInputElement>('.color-picker__channels .slider__number')].map((input) => input.value)).toEqual(['255', '84', '205']);
	redSlider.value = '100';
	redSlider.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(red.value).toBe('100');
	expect(target.querySelector('.color-picker__trigger-value')?.textContent).toBe('#6454CD');
	expect(changes).toEqual(['#FF54CD', '#6454CD']);
});

it('keeps CMYK channels editable when black hides their RGB contribution', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	const changes: string[] = [];
	flushSync(() => instances.push(mount(ColorPicker, {
		target,
		props: { id: 'coupled-cmyk', value: '#6699CC', onValueChange: (value) => changes.push(value) }
	})));
	target.querySelector<HTMLButtonElement>('#coupled-cmyk')!.click();
	await tick();
	await tick();
	target.querySelector<HTMLButtonElement>('#coupled-cmyk-format')!.click();
	await tick();
	[...target.querySelectorAll<HTMLButtonElement>('[role="option"]')]
		.find((option) => option.textContent?.trim() === 'CMYK')!.click();
	await tick();
	const fields = [...target.querySelectorAll<HTMLInputElement>('.color-picker__channels input[type="number"]')];
	fields[0].value = '20';
	fields[0].dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	fields[1].value = '30';
	fields[1].dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	fields[2].value = '40';
	fields[2].dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	fields[3].value = '100';
	fields[3].dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect([...target.querySelectorAll<HTMLInputElement>('.color-picker__channels input[type="range"]')].map((input) => input.value))
		.toEqual(['20', '30', '40', '100']);
	fields[0].value = '50';
	fields[0].dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect([...target.querySelectorAll<HTMLInputElement>('.color-picker__channels input[type="range"]')].map((input) => input.value))
		.toEqual(['50', '30', '40', '100']);
	fields[3].value = '0';
	fields[3].dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect([...target.querySelectorAll<HTMLInputElement>('.color-picker__channels input[type="range"]')].map((input) => input.value))
		.toEqual(['50', '30', '40', '0']);
	expect(target.querySelector('.color-picker__trigger-value')?.textContent).toBe('#80B399');
	expect(changes.at(-1)).toBe('#80B399');
});

it('keeps native required validation connected to the visible trigger', async () => {
	const form = document.createElement('form');
	document.body.append(form);
	flushSync(() => instances.push(mount(ColorPicker, {
		target: form,
		props: { id: 'required-accent', name: 'accent', value: '', required: true }
	})));
	const trigger = form.querySelector<HTMLButtonElement>('#required-accent')!;
	const value = form.querySelector<HTMLInputElement>('.color-picker__form-value')!;
	expect(value.required).toBe(true);
	expect(form.checkValidity()).toBe(false);
	await tick();
	expect(document.activeElement).toBe(trigger);
});
