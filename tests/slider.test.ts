import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Slider from '../src/lib/components/inputs-and-buttons/Slider.svelte';


const instances: ReturnType<typeof mount>[] = [];
afterEach(async () => {
	for (const instance of instances.splice(0)) await unmount(instance);
});

function pointer(target: EventTarget, type: string) {
	const event = new Event(type, { bubbles: true });
	Object.assign(event, { pointerId: 1, button: 0, isPrimary: true });
	target.dispatchEvent(event);
}

it('keeps pointer input continuous, then commits one exact tick without animation values', async () => {
	const form = document.createElement('form');
	document.body.append(form);
	const events: [string, number][] = [];
	flushSync(() => instances.push(mount(Slider, { target: form, props: {
		value: 25, min: 0, max: 100, step: 25, name: 'volume',
		ticks: [{ value: 0 }, { value: 30 }, { value: 100 }],
		oninput: (event) => events.push(['input', event.currentTarget.valueAsNumber]),
		onchange: (event) => events.push(['change', event.currentTarget.valueAsNumber])
	} })));
	const input = form.querySelector('input')!;
	pointer(input, 'pointerdown');
	await tick();
	expect(input.step).toBe('any');
	input.value = '43.7';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(new FormData(form).get('volume')).toBe('43.7');
	pointer(window, 'pointerup');
	await tick();
	expect(input.valueAsNumber).toBe(30);
	expect(new FormData(form).get('volume')).toBe('30');
	expect(events).toEqual([['input', 43.7], ['input', 30], ['change', 30]]);
	await new Promise((resolve) => setTimeout(resolve, 250));
	expect(events).toHaveLength(3);
	form.querySelectorAll('button')[2].click();
	await tick();
	expect(events.slice(3)).toEqual([['input', 100], ['change', 100]]);
	expect(input.step).toBe('25');
	form.querySelectorAll('button')[1].click();
	await tick();
	expect(input.valueAsNumber).toBe(30);
	expect(events.slice(-2)).toEqual([['input', 30], ['change', 30]]);
});

it('tracks one pointer from empty-track touch through moves and release', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	const events: [string, number][] = [];
	flushSync(() => instances.push(mount(Slider, { target, props: {
		value: 0, min: 0, max: 100, step: 25,
		ticks: [{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }],
		oninput: (event) => events.push(['input', event.currentTarget.valueAsNumber]),
		onchange: (event) => events.push(['change', event.currentTarget.valueAsNumber])
	} })));
	const input = target.querySelector<HTMLInputElement>('input[type="range"]')!;
	expect(input.style.touchAction).toBe('none');
	vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({ left: 10, width: 200 } as DOMRect);
	function pointerAt(target: EventTarget, type: string, pointerId: number, clientX: number) {
		const event = new Event(type, { bubbles: true });
		Object.assign(event, { pointerId, button: 0, isPrimary: true, clientX });
		target.dispatchEvent(event);
	}
	pointerAt(input, 'pointerdown', 7, 110);
	await tick();
	expect(input.parentElement?.classList.contains('slider--dragging')).toBe(true);
	expect(input.valueAsNumber).toBe(50);
	expect(events).toEqual([['input', 50]]);
	pointerAt(input, 'pointermove', 7, 150);
	await tick();
	expect(input.valueAsNumber).toBe(75);
	pointerAt(input, 'pointermove', 7, 210);
	await tick();
	expect(input.valueAsNumber).toBe(100);
	pointerAt(window, 'pointerup', 7, 210);
	await tick();
	expect(input.parentElement?.classList.contains('slider--dragging')).toBe(false);
	expect(input.valueAsNumber).toBe(100);
	expect(events).toEqual([['input', 50], ['input', 75], ['input', 100], ['change', 100]]);
});

it('tracks pointer moves after empty-track touch and commits the final value on cancellation', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	const events: [string, number][] = [];
	flushSync(() => instances.push(mount(Slider, { target, props: {
		value: 0, min: 0, max: 100, step: 25,
		ticks: [{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }],
		oninput: (event) => events.push(['input', event.currentTarget.valueAsNumber]),
		onchange: (event) => events.push(['change', event.currentTarget.valueAsNumber])
	} })));
	const input = target.querySelector<HTMLInputElement>('input[type="range"]')!;
	vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({ left: 10, width: 200 } as DOMRect);
	const down = new Event('pointerdown', { bubbles: true });
	Object.assign(down, { pointerId: 8, button: 0, isPrimary: true, clientX: 110 });
	input.dispatchEvent(down);
	const move = new Event('pointermove', { bubbles: true });
	Object.assign(move, { pointerId: 8, clientX: 170 });
	input.dispatchEvent(move);
	const cancel = new Event('pointercancel', { bubbles: true });
	Object.assign(cancel, { pointerId: 8 });
	window.dispatchEvent(cancel);
	await tick();
	expect(input.valueAsNumber).toBe(75);
	expect(events).toEqual([['input', 50], ['input', 75], ['change', 75]]);
});

it('restores native numeric steps and bounds without ticks, including cancellation', async () => {
	flushSync(() => instances.push(mount(Slider, { target: document.body, props: {
		value: 50, min: 0, max: 100, step: 25
	} })));
	const input = document.querySelector('input')!;
	expect(input.style.touchAction).toBe('');
	pointer(input, 'pointerdown');
	input.value = '63.4';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	pointer(window, 'pointercancel');
	await tick();
	expect(input.valueAsNumber).toBe(75);
	expect(input.step).toBe('25');
	input.value = '150';
	expect(input.valueAsNumber).toBe(100);
});

it('syncs the optional number field, keeps incomplete drafts, and resolves bounds on blur', async () => {
	const form = document.createElement('form');
	document.body.append(form);
	flushSync(() => instances.push(mount(Slider, { target: form, props: {
		id: 'brightness', label: 'Brightness', showInput: true, value: 50, min: 0, max: 100, step: 5, name: 'brightness'
	} })));
	const range = form.querySelector<HTMLInputElement>('input[type="range"]')!;
	const number = form.querySelector<HTMLInputElement>('input[type="number"]')!;
	expect(form.querySelectorAll('input[name="brightness"]')).toHaveLength(1);
	expect(new FormData(form).get('brightness')).toBe('50');
	expect(range.getAttribute('aria-label')).toBe('Brightness');
	expect(form.querySelector(`label[for="${number.id}"]`)).not.toBeNull();
	number.focus();
	number.value = '';
	number.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(number.value).toBe('');
	expect(range.value).toBe('50');
	number.value = '120';
	number.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(range.value).toBe('100');
	expect(new FormData(form).get('brightness')).toBe('100');
	number.blur();
	await tick();
	expect(number.value).toBe('100');
	number.focus();
	number.value = '27';
	number.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(range.value).toBe('25');
	expect(number.value).toBe('27');
	number.blur();
	await tick();
	expect(number.value).toBe('25');
	range.value = '25';
	range.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(number.value).toBe('25');
});

it('applies a custom track background and keeps the accent default', () => {
	const custom = document.createElement('div');
	const fallback = document.createElement('div');
	flushSync(() => {
		instances.push(mount(Slider, { target: custom, props: { background: 'linear-gradient(to right, red, blue)' } }));
		instances.push(mount(Slider, { target: fallback }));
	});
	expect(custom.firstElementChild?.getAttribute('style')).toContain('--slider-track-background: linear-gradient(to right, red, blue)');
	expect(custom.firstElementChild?.getAttribute('style')).toContain('--slider-progress-background: transparent');
	expect(fallback.firstElementChild?.getAttribute('style')).toContain('--slider-track-background: var(--loaf-surface-secondary)');
	expect(fallback.firstElementChild?.getAttribute('style')).toContain('--slider-progress-background: var(--loaf-accent)');
});

it('keeps disabled sliders inert when pointer and tick events are dispatched', async () => {
	const target = document.createElement('div');
	flushSync(() => instances.push(mount(Slider, {
		target,
		props: { value: 25, min: 0, max: 100, step: 25, disabled: true, ticks: [{ value: 25 }, { value: 75 }] }
	})));
	const input = target.querySelector<HTMLInputElement>('input[type="range"]')!;
	const slider = input.parentElement!;
	pointer(input, 'pointerdown');
	target.querySelector<HTMLButtonElement>('.slider__tick')!.click();
	await tick();
	expect(input.disabled).toBe(true);
	expect(slider.classList.contains('slider--disabled')).toBe(true);
	expect(slider.classList.contains('slider--dragging')).toBe(false);
	expect(input.value).toBe('25');
});


