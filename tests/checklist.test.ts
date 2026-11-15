import { afterEach, expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Checklist from '../src/lib/components/inputs-and-buttons/Checklist.svelte';

const instances: ReturnType<typeof mount>[] = [];
afterEach(async () => { for (const instance of instances.splice(0)) await unmount(instance); });

it('uses native label selection, successful form values and independent instances', async () => {
	const form = document.createElement('form');
	document.body.append(form);
	const items = [{ id: 'water', label: 'Water' }, { id: 'map', label: 'Map', disabled: true }];
	let value: string[] = [];
	flushSync(() => instances.push(mount(Checklist, { target: form, props: { items, legend: 'Pack', name: 'packing', onValueChange: (next) => { value = next; } } })));
	const other = document.createElement('div');
	document.body.append(other);
	flushSync(() => instances.push(mount(Checklist, { target: other, props: { items, legend: 'Other' } })));
	form.querySelector('label')!.click();
	await tick();
	expect(value).toEqual(['water']);
	expect(new FormData(form).getAll('packing')).toEqual(['water']);
	expect(other.querySelector<HTMLInputElement>('input')!.checked).toBe(false);
	expect(form.querySelector<HTMLInputElement>('input[value="map"]')!.disabled).toBe(true);
});
