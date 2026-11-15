import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import FlavorPicker from '../src/lib/components/nav/FlavorPicker.svelte';
import { registerFlavor, unregisterFlavor } from '../src/lib/state/flavor-registry';

const expectedArtwork = {
	skypiea: 'skypieaArt',
	alabasta: 'alabastaArt',
	'romance dawn': 'romanceDawnArt',
	onigashima: 'onigashimaArt',
	elbaf: 'elbafArt'
} as const;

let instance: ReturnType<typeof mount>;
const names = Object.keys(expectedArtwork);

afterEach(async () => {
	if (instance) await unmount(instance);
	for (const name of names) unregisterFlavor(name);
});

it('keeps flavor artwork keyed to its definition in reordered and filtered picker rows', async () => {
	const layout = readFileSync(
		resolve(process.cwd(), 'src/routes/+layout.svelte'),
		'utf8'
	);
	for (const name of names) {
		const artwork = expectedArtwork[name as keyof typeof expectedArtwork];
		expect(layout).toContain(`import ${artwork} from '$lib/assets/flavorartwork/`);
		expect(layout).toMatch(new RegExp(`name: '${name}',[\\s\\S]*?iconSrc: ${artwork}`));
	}

	const definitions = [...names].reverse().map((name) => ({
		name,
		description: `${name} palette`,
		iconSrc: `/artwork/${expectedArtwork[name as keyof typeof expectedArtwork]}`,
		isDark: false,
		cssVariables: { '--loaf-surface': '#fff', '--loaf-text': '#111' }
	}));
	definitions.forEach(registerFlavor);

	const onSelect = vi.fn();
	flushSync(() => {
		instance = mount(FlavorPicker, {
			target: document.body,
			props: { pickerOnly: true, selected: 'alabasta', onSelect }
		});
	});

	const getRows = () =>
		[...document.querySelectorAll<HTMLButtonElement>('.flavor-picker__row')].map((row) => ({
			name: row.querySelector('.flavor-picker__name')?.textContent?.trim(),
			sources: [...row.querySelectorAll('img')].map((image) => image.getAttribute('src'))
		}));
	expect(getRows()).toEqual(
		[...names].reverse().map((name) => {
			const source = `/artwork/${expectedArtwork[name as keyof typeof expectedArtwork]}`;
			return { name, sources: [source, source] };
		})
	);

	const search = document.querySelector<HTMLInputElement>('input[aria-label="Search flavors"]')!;
	search.value = 'romance';
	search.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(getRows()).toEqual([
		{
			name: 'romance dawn',
			sources: [
				`/artwork/${expectedArtwork['romance dawn']}`,
				`/artwork/${expectedArtwork['romance dawn']}`
			]
		}
	]);
	rowsByName('romance dawn').click();
	await tick();
	expect(onSelect).toHaveBeenCalledWith(definitions.find(({ name }) => name === 'romance dawn'));
});

function rowsByName(name: string) {
	return [...document.querySelectorAll<HTMLButtonElement>('.flavor-picker__row')].find(
		(row) => row.querySelector('.flavor-picker__name')?.textContent?.trim() === name
	)!;
}
