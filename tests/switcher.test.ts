import { afterEach, expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import SwitcherConsumer from './fixtures/switcher-consumer.svelte';

const originalResizeObserver = globalThis.ResizeObserver;

afterEach(() => {
	if (originalResizeObserver) globalThis.ResizeObserver = originalResizeObserver;
	else Reflect.deleteProperty(globalThis, 'ResizeObserver');
});

it('tracks only the namespaced selected button and moves the highlight on selection', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	globalThis.ResizeObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
	const instance = mount(SwitcherConsumer, { target });
	flushSync();

	const switcher = target.querySelector('.switcher')!;
	const buttons = [...switcher.querySelectorAll('button')];
	const highlight = switcher.querySelector<HTMLElement>('.highlight')!;
	expect(buttons[0].classList.contains('active')).toBe(false);
	expect(switcher.querySelector('button.active')).toBeNull();
	expect(switcher.querySelector('button.loaf-active')).toBe(buttons[1]);

	switcher.getBoundingClientRect = () => ({
		x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40, toJSON() {}
	});
	buttons.forEach((button, index) => {
		button.getBoundingClientRect = () => ({
			x: index * 40, y: 0, left: index * 40, top: 0, right: index * 40 + 40, bottom: 30, width: 40, height: 30, toJSON() {}
		});
	});
	Object.defineProperty(switcher, 'clientLeft', { value: 0 });
	Object.defineProperty(switcher, 'scrollLeft', { value: 0 });
	Object.defineProperty(switcher, 'clientTop', { value: 0 });

	await tick();
	await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
	expect(highlight.hidden).toBe(false);
	expect(highlight.style.transform).toContain('translate(40px');

	buttons[2].click();
	await tick();
	await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
	expect(switcher.querySelector('button.loaf-active')).toBe(buttons[2]);
	expect(highlight.style.transform).toContain('translate(80px');

	await unmount(instance);
});
