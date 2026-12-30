import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { readLabComponents } from '../scripts/lab-components.mjs';

test('lab reads public prop types, including optional nested fields and imported choices', (t) => {
	const dir = mkdtempSync(join(tmpdir(), 'loaf-lab-'));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	const entry = join(dir, 'index.ts');
	const types = join(dir, 'types.ts');
	writeFileSync(entry, `
		export { default as Example } from './Example.svelte';
		export type { Size } from './types.js';
	`);
	writeFileSync(types, `export type Size = 'small' | 'large';`);
	writeFileSync(join(dir, 'Example.svelte'), `<script lang="ts">
		import type { Size } from './types.js';
		let { size, label, mixed, items, onChange }: {
			size?: Size;
			label: string;
			mixed?: Size | number;
			items?: { label: string; description?: string }[];
			onChange?: () => void;
		} = $props();
	</script>`);
	writeFileSync(join(dir, 'Private.svelte'), '<p>not exported</p>');
	const watched = [];
	assert.deepEqual(readLabComponents(entry, (path) => watched.push(resolve(path))), {
		Example: {
			size: { kind: 'string', optional: true, options: ['small', 'large'] },
			label: { kind: 'string', optional: false },
			mixed: { kind: 'json', optional: true },
			items: {
				kind: 'array', optional: true,
				item: { kind: 'object', fields: {
					label: { kind: 'string', optional: false },
					description: { kind: 'string', optional: true }
				} }
			},
			onChange: { kind: 'code', optional: true }
		}
	});
	assert.ok(watched.includes(types), 'watch the type source as well as the component');

	writeFileSync(types, `export type Size = 'compact' | 'wide';`);
	assert.deepEqual(readLabComponents(entry).Example.size.options, ['compact', 'wide']);
});

test('lab finds choices without a curated list and leaves unrestricted props alone', () => {
	const components = readLabComponents();
	assert.ok(components.Navbar.position.options.includes('left-top'));
	assert.deepEqual(components.Selector.origin.options, ['start', 'center', 'end']);
	assert.equal(components.Selector.label.kind, 'string');
	assert.equal(components.FieldLabel.children.kind, 'code');
	assert.equal(components.Switcher.items.kind, 'code');
	assert.deepEqual(components.SwitcherItem.value, { kind: 'string', optional: false });
	assert.equal(components.SwitcherItem.children.kind, 'code');
	assert.deepEqual(components.Checklist.items.item.fields.description, { kind: 'string', optional: true });
	assert.deepEqual(components.Checklist.items.item.fields.disabled, { kind: 'boolean', optional: true });
});
