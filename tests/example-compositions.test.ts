import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import HabitGrid from '../src/lib/site/habit-grid.svelte';
import RecipeKitchen from '../src/lib/site/recipe-kitchen.svelte';
import StudioShop from '../src/lib/site/studio-shop.svelte';

const instances: ReturnType<typeof mount>[] = [];

afterEach(async () => {
	for (const instance of instances.splice(0)) await unmount(instance);
	vi.unstubAllGlobals();
});

beforeEach(() => {
	vi.stubGlobal('ResizeObserver', class {
		observe() {}
		unobserve() {}
		disconnect() {}
	});
});

it('keeps habit and ingredient checklist state connected to their summaries', async () => {
	const habits = document.createElement('div');
	document.body.append(habits);
	flushSync(() => instances.push(mount(HabitGrid, { target: habits })));
	habits.querySelectorAll('label')[1].click();
	await tick();
	expect(habits.querySelector('[role="status"]')?.textContent).toContain('2 habits completed');

	const recipe = document.createElement('div');
	document.body.append(recipe);
	flushSync(() => instances.push(mount(RecipeKitchen, { target: recipe })));
	const chickpeas = [...recipe.querySelectorAll('label')].find((label) =>
		label.textContent?.includes('cooked chickpeas')
	)!;
	chickpeas.click();
	await tick();
	expect(recipe.querySelector('[role="status"]')?.textContent).toContain('1 of 3 ingredients ready');
});

it('keeps plan selection, billing, and continuation connected in the shop example', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	flushSync(() => instances.push(mount(StudioShop, { target })));
	target.querySelector<HTMLButtonElement>('[aria-label="Choose Personal"]')!.click();
	await tick();
	expect(target.querySelector<HTMLButtonElement>('[aria-label="Choose Personal"]')?.getAttribute('aria-pressed')).toBe('true');
	target.querySelector<HTMLButtonElement>('button.loaf-primary')!.click();
	await tick();
	expect(target.querySelector('[role="status"]')?.textContent).toContain('Personal workspace ready');

	target.querySelectorAll<HTMLButtonElement>('button').item(1).click();
	await tick();
	expect(target.textContent).toContain('$9');
	target.querySelector<HTMLButtonElement>('[aria-label="Choose Studio"]')!.click();
	await tick();
	expect(target.textContent).toContain('$108 / year');
});
