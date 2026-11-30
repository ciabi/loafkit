import { expect, it } from 'vitest';
import { mount, tick, unmount } from 'svelte';
import { readFileSync, readdirSync } from 'node:fs';
import ApiReference from '../src/docs/presentation/api-reference.svelte';

it('labels component props, type values and function parameters/returns without changing anchors', async () => {
	const component = mount(ApiReference, {
		target: document.body,
		props: {
			id: 'callback-props',
			title: 'Example',
			kind: 'Component',
			entries: [
				{
					name: 'onSelect',
					type: '(value: string) => void',
					default: 'undefined',
					description: 'handles a selection.'
				}
			]
		}
	});
	const type = mount(ApiReference, {
		target: document.body,
		props: {
			id: 'content-type',
			title: 'ToastContent',
			kind: 'Type',
			entries: [
				{
					name: 'string',
					type: 'string',
					default: '—',
					allowedValue: true,
					description: 'text content.'
				}
			]
		}
	});
	const fn = mount(ApiReference, {
		target: document.body,
		props: {
			id: 'show-function',
			title: 'show(message)',
			kind: 'Function',
			entries: [
				{
					name: 'message',
					type: 'ToastContent',
					default: '—',
					required: true,
					description: 'content.'
				}
			],
			returns: { type: 'ToastHandle', description: 'callable dismissal.' }
		}
	});
	await tick();
	expect(document.querySelector('#callback-props')?.parentElement?.textContent).toContain(
		'Component'
	);
	expect(document.querySelector('#callback-props-onSelect')).not.toBeNull();
	expect(document.querySelector('#content-type')?.parentElement?.textContent).toContain('Type');
	expect(document.querySelector('#content-type-string')?.textContent).not.toMatch(
		/required|optional/
	);
	expect(document.querySelector('#show-function')?.parentElement?.textContent).toContain(
		'Function'
	);
	expect(document.querySelector('#show-function-message')?.textContent).toContain('required');
	expect(document.querySelector('#show-function-returns')?.textContent).toContain('ToastHandle');
	expect(document.querySelector('#show-function-returns')?.textContent).not.toContain('optional');
	await Promise.all([unmount(component), unmount(type), unmount(fn)]);
});

it('gives every docs and gallery reference an explicit valid kind and a subject title', () => {
	const paths = readdirSync('src/docs/content', { recursive: true })
		.filter((path) => String(path).endsWith('.svx'))
		.map((path) => `src/docs/content/${path}`);
	paths.push('src/routes/gallery/+page.svelte');
	const counts = { Type: 0, Function: 0, Component: 0 };
	for (const path of paths) {
		const source = readFileSync(path, 'utf8');
		for (const match of source.matchAll(/<ApiReference\b[\s\S]*?\/>/g)) {
			const tag = match[0];
			const kind = tag.match(/\bkind="([^"]+)"/)?.[1];
			const title = tag.match(/\btitle="([^"]+)"/)?.[1];
			expect(['Type', 'Function', 'Component'], path).toContain(kind);
			expect(title, path).toBeTruthy();
			expect(title, path).not.toMatch(/methods|type-options|Registry functions/i);
			counts[kind as keyof typeof counts]++;
			if (kind === 'Function') expect(tag, path).toContain('returns=');
			if (title === 'ToastContent' || title === 'ToasterOptions') expect(kind).toBe('Type');
			if (title === 'Toasts') expect(kind).toBe('Component');
		}
	}
	expect(counts).toEqual({ Type: 25, Function: 8, Component: 41 });
});
