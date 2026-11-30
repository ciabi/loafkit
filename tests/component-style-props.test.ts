import { expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Card from '../src/lib/components/misc/Card.svelte';
import Tags from '../src/lib/components/misc/Tags.svelte';
import Input from '../src/lib/components/inputs-and-buttons/Input.svelte';
import Codegroup from '../src/lib/components/misc/Codegroup.svelte';

it('merges custom classes and forwards styles to component roots', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => {
		instance = mount(Card, {
			target,
			props: { class: 'consumer-card', style: 'outline: 1px solid red', title: 'Card' }
		});
	});
	let card = target.querySelector('.card')!;
	expect(card.classList.contains('consumer-card')).toBe(true);
	expect(card.getAttribute('style')).toContain('outline: 1px solid red');
	await unmount(instance!);

	flushSync(() => {
		instance = mount(Card, {
			target,
			props: { class: 'consumer-card', style: 'outline: 1px solid blue', href: '/card', title: 'Card' }
		});
	});
	card = target.querySelector('.card')!;
	expect(card.tagName).toBe('A');
	expect(card.classList.contains('consumer-card')).toBe(true);
	expect(card.getAttribute('style')).toContain('outline: 1px solid blue');
	await unmount(instance!);

	flushSync(() => {
		instance = mount(Input, { target, props: { placeholder: '', class: 'consumer-input', style: 'outline: 1px solid green' } });
	});
	const input = target.querySelector('.input-wrapper')!;
	expect(input.classList.contains('consumer-input')).toBe(true);
	expect(input.getAttribute('style')).toContain('--width: 100%');
	expect(input.getAttribute('style')).toContain('outline: 1px solid green');
	await unmount(instance!);

	flushSync(() => {
		instance = mount(Tags, { target, props: { tags: [], class: 'consumer-tags', style: 'outline: 1px solid purple' } });
	});
	const tags = target.querySelector('.tags-container')!;
	expect(tags.classList.contains('consumer-tags')).toBe(true);
	expect(tags.getAttribute('style')).toContain('outline: 1px solid purple');
	await unmount(instance!);

	flushSync(() => {
		instance = mount(Codegroup, { target, props: { class: 'consumer-codegroup', style: 'outline: 1px solid orange', entries: [{ label: 'npm', code: 'npm install' }] } });
	});
	const codegroup = target.querySelector('.codegroup')!;
	expect(codegroup.classList.contains('consumer-codegroup')).toBe(true);
	expect(codegroup.getAttribute('style')).toContain('outline: 1px solid orange');
	await unmount(instance!);
});
