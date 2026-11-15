import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Tracker from '../src/lib/site/animemanga.svelte';
import { fallbackCatalog, enrichEntries, validEntry } from '../src/lib/site/anime-manga-tracker';
import { examplePages, resolveExample } from '../src/lib/site/example-pages';

let instance: ReturnType<typeof mount> | undefined;
afterEach(async () => {
	if (instance) await unmount(instance);
	instance = undefined;
	localStorage.clear();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

it('replaces three choices with one and migrates saved links', () => {
	expect(examplePages.filter((item) => ['media', 'books', 'reading'].includes(item.id))).toEqual([
		{ id: 'media', name: 'Anime & manga tracker' }
	]);
	expect(resolveExample('books')).toBe('media');
	expect(resolveExample('reading')).toBe('media');
	expect(resolveExample('invalid')).toBe('conversation');
});

it('validates bounds, unknown totals, zero/unrated, repeats and real ordered dates without deriving status', () => {
	const entry = { ...fallbackCatalog()[0], total: 12, status: 'planning', progress: 12, rating: 0 };
	expect(validEntry(entry)).toBe(true);
	for (const change of [
		{ progress: 13 },
		{ progress: -1 },
		{ progress: 1.5 },
		{ rating: 11 },
		{ rating: -1 },
		{ repeats: -1 },
		{ repeats: 0.5 },
		{ start: '2026-02-30' },
		{ start: '2026-13-01' },
		{ start: '2026-05-01', end: '2026-04-01' }
	]) {
		expect(validEntry({ ...entry, ...change })).toBe(false);
	}
	expect(validEntry({ ...entry, total: null, progress: 10000, rating: null })).toBe(true);
});

async function start() {
	vi.useFakeTimers();
	const target = document.createElement('div');
	document.body.append(target);
	flushSync(() => {
		instance = mount(Tracker, { target });
	});
	await vi.advanceTimersByTimeAsync(0);
	await tick();
	return target;
}
function button(name: string) {
	return [...document.querySelectorAll<HTMLButtonElement>('button')].find(
		(item) => item.textContent?.trim() === name
	)!;
}
async function fill(suffix: string, value: string) {
	const input = document.querySelector<HTMLInputElement>(`[id$="-${suffix}"]`)!;
	input.value = value;
	input.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
}
async function dismiss(name = 'Cancel') {
	button(name).click();
	await vi.advanceTimersByTimeAsync(160);
	await tick();
}

it('keeps fallback usable, switches both tabs, filters, cancels draft edits and saves all fields', async () => {
	const target = await start();
	expect(target.textContent).toContain('0 / 26');
	(target.querySelector('[href="#manga"]') as HTMLElement).click();
	await tick();
	expect(target.querySelector('.tracker__group h3')?.textContent).toBe('Reading');
	(target.querySelector('[href="#anime"]') as HTMLElement).click();
	await fill('search', 'Cowboy Bebop');
	expect(target.querySelectorAll('.tracker .card')).toHaveLength(1);
	(target.querySelector('.tracker .card') as HTMLElement).click();
	await tick();
	await fill('notes', 'discard me');
	await dismiss();
	(target.querySelector('.tracker .card') as HTMLElement).click();
	await tick();
	expect((document.querySelector('[id$="-notes"]') as HTMLTextAreaElement).value).toBe('');
	await fill('progress', '7');
	await fill('rating', '0');
	await fill('repeats', '2');
	await fill('start', '2026-01-02');
	await fill('end', '2026-02-03');
	await fill('notes', 'Keep this note');
	button('Save').click();
	await vi.advanceTimersByTimeAsync(160);
	await tick();
	expect(target.querySelector('.tracker .card')?.textContent).toContain('7 / 26');
	const saved = JSON.parse(localStorage.getItem('loafkit-anime-manga-v1')!)[0];
	expect(saved).toMatchObject({
		progress: 7,
		rating: 0,
		repeats: 2,
		start: '2026-01-02',
		end: '2026-02-03',
		notes: 'Keep this note',
		status: 'active'
	});
});

it('uses timed deletion, cancels safely, resets on fresh confirmation and persists deletion', async () => {
	const target = await start();
	(target.querySelector('.tracker .card') as HTMLElement).click();
	await tick();
	button('Delete').click();
	await tick();
	expect(button('Delete title (3)').disabled).toBe(true);
	button('Delete title (3)').click();
	expect(target.querySelectorAll('.tracker .card')).toHaveLength(3);
	await vi.advanceTimersByTimeAsync(1000);
	button('Cancel deletion').click();
	await tick();
	await dismiss();
	(target.querySelector('.tracker .card') as HTMLElement).click();
	await tick();
	button('Delete').click();
	await tick();
	expect(button('Delete title (3)').disabled).toBe(true);
	await vi.advanceTimersByTimeAsync(3000);
	expect(button('Delete title').disabled).toBe(false);
	button('Delete title').click();
	await vi.advanceTimersByTimeAsync(160);
	await tick();
	expect(target.querySelectorAll('.tracker .card')).toHaveLength(2);
	expect(JSON.parse(localStorage.getItem('loafkit-anime-manga-v1')!)[0].deleted).toBe(true);
});

it('renders verified totals and restores saved local tracking', async () => {
	const target = await start();
	expect(target.textContent).toContain('MyAnimeList');
	(target.querySelector('.tracker .card') as HTMLElement).click();
	await tick();
	await fill('progress', '5');
	button('Save').click();
	await vi.advanceTimersByTimeAsync(160);
	await unmount(instance!);
	instance = undefined;
	const restored = await start();
	expect(restored.textContent).toContain('MyAnimeList');
	expect(restored.querySelector('.tracker .card')?.textContent).toContain('5 / 26');
});

it('enriches known saved totals without changing tracking or ambiguous franchise entries', () => {
	const saved = { ...fallbackCatalog()[0], total: null, progress: 7, notes: 'keep', deleted: true };
	expect(enrichEntries([saved], fallbackCatalog())[0]).toEqual({ ...saved, total: 26 });
	const ambiguous = { ...saved, id: 'fallback-0', title: 'Pokémon' };
	expect(enrichEntries([ambiguous], fallbackCatalog())[0]).toEqual(ambiguous);
	expect(fallbackCatalog().every((item) => Number.isInteger(item.total))).toBe(true);
});
