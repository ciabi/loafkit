import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compile } from 'svelte/compiler';

test('form controls expose optional binding and commit hooks', () => {
	for (const name of ['Toggle', 'Input', 'Selector', 'Checklist', 'Slider', 'ColorPicker', 'Switcher', 'FlavorPicker']) {
		const folder = name === 'FlavorPicker' ? 'nav' : 'inputs-and-buttons';
		const filename = 'src/lib/components/' + folder + '/' + name + '.svelte';
		const source = readFileSync(filename, 'utf8');
		compile(source, { filename });
		assert.ok(source.includes('$bindable(') && source.includes('onChange?'), name);
	}
});
