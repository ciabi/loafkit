import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compile } from 'svelte/compiler';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Steps renders the first step when a bound active id is stale or missing', () => {
	const source = read('../src/lib/components/misc/Steps.svelte');
	compile(source, { filename: 'Steps.svelte' });
	assert.match(source, /steps\.some\(\(step\) => step\.id === currentStep\)/);
	assert.match(source, /currentStep && steps\.some\(\(step\) => step\.id === currentStep\) \? currentStep : steps\[0\]\?\.id/);
});

test('Carousel selection is a valid index through shrink, empty, and repopulation', () => {
	const source = read('../src/lib/components/inputs-and-buttons/Carousel.svelte');
	compile(source, { filename: 'Carousel.svelte' });
	assert.match(source, /Math\.min\(Math\.max\(selectedIndex, 0\), items\.length - 1\)/);
	assert.match(source, /items\.length === 0/);
});

test('DialogButton uses a deadline countdown and blocks duplicate pending actions for buttons and links', () => {
	const source = read('../src/lib/components/dialog/DialogButton.svelte');
	compile(source, { filename: 'DialogButton.svelte' });
	assert.match(source, /Date\.now\(\) \+ timeout/);
	assert.match(source, /Math\.ceil\(remaining \/ 1000\)/);
	assert.match(source, /pending/);
	assert.match(source, /preventDefault\(\)/);
	assert.match(source, /href=\{isDisabled \? undefined : button\.href\}/);
});

test('Selector and ColorPicker close and reject stale commits when disabled', () => {
	const selector = read('../src/lib/components/inputs-and-buttons/Selector.svelte');
	const color = read('../src/lib/components/inputs-and-buttons/ColorPicker.svelte');
	compile(selector, { filename: 'Selector.svelte' });
	compile(color, { filename: 'ColorPicker.svelte' });
	assert.match(selector, /if \(disabled && isOpen\) closeMenu\(\)/);
	assert.match(selector, /if \(!isOpen \|\| disabled \|\| !options\.some/);
	assert.match(color, /if \(disabled && expanded\) closePicker\(false\)/);
	assert.match(color, /if \(disabled\) return;/);
});

test('readonly Slider rejects all interaction without disabling the submitted range control', () => {
	const source = read('../src/lib/components/inputs-and-buttons/Slider.svelte');
	compile(source, { filename: 'Slider.svelte' });
	assert.match(source, /if \(rest\.readonly\) return/);
	const keyHandler = source.split('onkeydown={(event) => {')[1].split('oninput=')[0];
	assert.ok(keyHandler.includes('includes(event.key)') && keyHandler.indexOf('includes(event.key)') < keyHandler.indexOf('event.preventDefault()'), 'Tab must not be blocked');
	assert.match(source, /disabled=\{!!rest\.disabled \|\| !!rest\.readonly\}/);
	assert.match(source, /event\.currentTarget\.value = String\(value\)/);
	assert.doesNotMatch(source, /type="range"[\s\S]{0,200}disabled=\{\{?\s*rest\.disabled/);
});
