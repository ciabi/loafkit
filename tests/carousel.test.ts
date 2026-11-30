import { expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import CarouselItem from '../src/lib/components/inputs-and-buttons/CarouselItem.svelte';

it('omits image markup for items without an image source', async () => {
	const target = document.createElement('div');
	const instance = mount(CarouselItem, {
		target,
		props: { item: { title: 'No artwork', description: 'Still selectable' }, isActive: false }
	});
	flushSync();
	expect(target.textContent).toContain('No artwork');
	expect(target.querySelector('img')).toBeNull();
	await unmount(instance);
});

it('renders the supplied image source', async () => {
	const target = document.createElement('div');
	const instance = mount(CarouselItem, {
		target,
		props: {
			item: { title: 'Artwork', description: '', imageSrc: '/artwork.png' },
			isActive: false
		}
	});
	flushSync();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('/artwork.png');
	await unmount(instance);
});
