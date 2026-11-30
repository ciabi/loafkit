import { afterEach, expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Selector from '../src/lib/components/inputs-and-buttons/Selector.svelte';

const instances: ReturnType<typeof mount>[] = [];
const originalScrollHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');

afterEach(async () => {
	for (const instance of instances.splice(0)) await unmount(instance);
	if (originalScrollHeight) {
		Object.defineProperty(HTMLElement.prototype, 'scrollHeight', originalScrollHeight);
	} else {
		Reflect.deleteProperty(HTMLElement.prototype, 'scrollHeight');
	}
});

it('limits the list to a clipping container and keeps keyboard focus behavior', async () => {
	Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
		configurable: true,
		get() {
			return this.getAttribute('role') === 'listbox' ? 300 : 0;
		}
	});

	const container = document.createElement('div');
	container.style.overflowY = 'auto';
	Object.defineProperty(container, 'clientHeight', { value: 200 });
	Object.defineProperty(container, 'clientTop', { value: 0 });
	container.getBoundingClientRect = () => ({
		x: 0, y: 100, left: 0, top: 100, right: 300, bottom: 300, width: 300, height: 200,
		toJSON() {}
	});
	document.body.append(container);

	const selected: string[] = [];
	flushSync(() => instances.push(mount(Selector, {
		target: container,
		props: {
			id: 'clipped-selector',
			selected: 'first',
			options: [
				{ value: 'first', label: 'First' },
				{ value: 'second', label: 'Second' }
			],
			onValueChange: (value) => selected.push(value)
		}
	})));

	const trigger = container.querySelector<HTMLButtonElement>('#clipped-selector')!;
	const wrapper = trigger.parentElement!;
	let nearBottom = true;
	wrapper.getBoundingClientRect = () => {
		const top = nearBottom ? 245 : 110;
		return { x: 0, y: top, left: 0, top, right: 180, bottom: top + 40, width: 180, height: 40, toJSON() {} };
	};

	trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
	await tick();
	await tick();
	const list = container.querySelector<HTMLUListElement>('[role="listbox"]')!;
	expect(list.classList.contains('options-menu--open-up')).toBe(true);
	expect(list.style.maxHeight).toBe('139px');
	expect(document.activeElement).toBe(list.querySelector('[role="option"]'));

	nearBottom = false;
	window.dispatchEvent(new Event('scroll'));
	await tick();
	expect(list.classList.contains('options-menu--open-up')).toBe(false);
	expect(list.style.maxHeight).toBe('144px');

	document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
	await tick();
	expect(document.activeElement?.textContent?.trim()).toBe('Second');
	(document.activeElement as HTMLButtonElement).click();
	await tick();
	expect(selected).toEqual(['second']);
	expect(trigger.getAttribute('aria-expanded')).toBe('false');
	expect(document.activeElement).toBe(trigger);
	container.remove();
});
