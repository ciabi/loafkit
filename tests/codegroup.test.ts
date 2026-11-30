import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Codegroup from '../src/lib/components/misc/Codegroup.svelte';

vi.mock('../src/lib/state/shiki.js', () => ({ highlightCode: async () => '' }));

const entries = [
	{ label: 'npm', code: 'npm install loaf', language: 'bash' },
	{ label: 'pnpm', code: 'pnpm add loaf', filename: 'install.sh', language: 'bash' },
	{ label: 'Source', code: '<p>Loaf</p>', language: 'svelte' }
];
const instances: ReturnType<typeof mount>[] = [];
function render(items = entries) {
	const target = document.createElement('div');
	document.body.append(target);
	flushSync(() => instances.push(mount(Codegroup, { target, props: { entries: items } })));
	return target;
}
afterEach(async () => {
	for (const instance of instances.splice(0)) await unmount(instance);
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe('Codegroup', () => {
	it('renders and copies only selected source, resetting copy feedback on selection', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal('navigator', { clipboard: { writeText } });
		const target = render();
		expect(target.querySelectorAll('pre')).toHaveLength(1);
		expect(target.querySelector('pre')?.textContent).toBe(entries[0].code);
		(target.querySelector('[aria-label="Copy code"]') as HTMLButtonElement).click();
		await tick();
		expect(writeText).toHaveBeenLastCalledWith(entries[0].code);
		(target.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1]).click();
		await tick();
		expect(target.querySelector('pre')?.textContent).toBe(entries[1].code);
		expect(target.textContent).toContain('install.sh');
		(target.querySelector('[aria-label="Copy code"]') as HTMLButtonElement).click();
		await tick();
		expect(writeText).toHaveBeenLastCalledWith(entries[1].code);
	});

	it('uses roving focus, wrapping arrows, Home/End and independent ARIA relationships', async () => {
		const first = render();
		const second = render();
		const tabs = first.querySelectorAll<HTMLButtonElement>('[role="tab"]');
		for (const [key, expected] of [['ArrowLeft', 2], ['ArrowRight', 0], ['End', 2], ['Home', 0]] as const) {
			const current = first.querySelector<HTMLButtonElement>('[aria-selected="true"]')!;
			current.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
			await tick();
			expect(document.activeElement).toBe(tabs[expected]);
			expect(tabs[expected].tabIndex).toBe(0);
			expect(first.querySelectorAll('[role="tab"][tabindex="0"]')).toHaveLength(1);
		}
		for (const tab of tabs) {
			const panel = document.getElementById(tab.getAttribute('aria-controls')!)!;
			expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
		}
		expect(second.querySelector('[role="tab"]')?.getAttribute('aria-selected')).toBe('true');
		const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('renders nothing for empty entries and a usable single tab', () => {
		expect(render([]).childElementCount).toBe(0);
		const target = render(entries.slice(0, 1));
		expect(target.querySelectorAll('[role="tab"]')).toHaveLength(1);
		expect(target.querySelector('[role="tabpanel"]')?.hasAttribute('hidden')).toBe(false);
	});
});
