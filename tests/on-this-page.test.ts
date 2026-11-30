import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import OnThisPage from '../src/lib/components/nav/OnThisPage.svelte';

let instance: ReturnType<typeof mount> | undefined;
const originalFonts = Object.getOwnPropertyDescriptor(document, 'fonts');

afterEach(async () => {
	if (instance) await unmount(instance);
	instance = undefined;
	if (originalFonts) Object.defineProperty(document, 'fonts', originalFonts);
	else Reflect.deleteProperty(document, 'fonts');
	vi.unstubAllGlobals();
});

it('keeps the active row in its own scrollport without following manual list exploration', async () => {
	vi.stubGlobal('ResizeObserver', class {
		observe() {}
		disconnect() {}
	});
	Object.defineProperty(document, 'fonts', {
		configurable: true,
		value: { addEventListener() {}, removeEventListener() {} }
	});
	let activeHeading = 0;
	const scrollContainer = document.createElement('div');
	Object.defineProperties(scrollContainer, {
		clientHeight: { value: 100 },
		scrollHeight: { value: 500 },
		getBoundingClientRect: {
			value: () => ({ top: 0, bottom: 100, left: 0, right: 200, width: 200, height: 100, x: 0, y: 0, toJSON() {} })
		}
	});
	const content = document.createElement('div');
	const headings = Array.from({ length: 6 }, (_, index) => {
		const heading = document.createElement('h2');
		heading.id = `toc-heading-${index}`;
		document.body.append(heading);
		heading.getBoundingClientRect = () => {
			const top = index === activeHeading ? 20 : 300 + index * 30;
			return { top, bottom: top + 20, left: 0, right: 200, width: 200, height: 20, x: 0, y: top, toJSON() {} };
		};
		return { id: heading.id, text: `Section ${index + 1}` };
	});
	const target = document.createElement('div');
	document.body.append(scrollContainer, target);
	flushSync(() => {
		instance = mount(OnThisPage, {
			target,
			props: { headings, scrollContainer, content, viewport: () => ({ top: 0, bottom: 100 }) }
		});
	});
	await tick();

	const list = target.querySelector<HTMLUListElement>('.on-this-page__list')!;
	const rows = [...list.querySelectorAll<HTMLElement>('li')];
	Object.defineProperties(list, {
		clientHeight: { configurable: true, value: 80 },
		scrollHeight: { configurable: true, value: 196 },
		getBoundingClientRect: {
			configurable: true,
			value: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} })
		}
	});
	rows.forEach((row, index) => {
		Object.defineProperties(row, {
			offsetTop: { configurable: true, value: 20 + index * 30 },
			offsetHeight: { configurable: true, value: 24 },
			getBoundingClientRect: {
				configurable: true,
				value: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} })
			}
		});
	});

	activeHeading = 5;
	scrollContainer.scrollTop = 160;
	scrollContainer.dispatchEvent(new Event('scroll'));
	await tick();
	expect(list.scrollTop).toBeGreaterThan(0);
	const activeTop = rows[activeHeading].offsetTop - list.offsetTop;
	const activeBottom = activeTop + rows[activeHeading].offsetHeight;
	expect(activeTop).toBeGreaterThanOrEqual(list.scrollTop);
	expect(activeBottom).toBeLessThanOrEqual(list.scrollTop + list.clientHeight);
	expect(scrollContainer.scrollTop).toBe(160);
	expect(document.activeElement).toBe(document.body);
	expect(target.querySelector('.on-this-page__content')?.getAttribute('style'))
		.toContain(`--indicator-top: ${rows[activeHeading].offsetTop - list.scrollTop}px`);

	list.scrollTop = 0;
	list.dispatchEvent(new Event('scroll'));
	await tick();
	scrollContainer.dispatchEvent(new Event('scroll'));
	await tick();
	expect(list.scrollTop).toBe(0);
	expect(scrollContainer.scrollTop).toBe(160);
});
