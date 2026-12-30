import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compile } from 'svelte/compiler';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const loafCss = read('../src/lib/styles/loaf.css');

test('Loafkit code contrast and shadow declarations use valid CSS forms', () => {
	assert.match(loafCss, /code\s*\{[^}]*background-color:\s*var\(--loaf-code-bg\);[^}]*color:\s*var\(--loaf-code-text,\s*white\);/s);
	assert.match(loafCss, /--loaf-shadow-inner:\s*inset 0 2px 4px 0 color-mix\(in srgb, var\(--loaf-shadow-color\) 5%, transparent\);/);
	assert.doesNotMatch(loafCss, /rgba\(\s*var\(--loaf-shadow-color\)/);
});

test('shared paragraph selector is unique and disabled buttons skip hover styling', () => {
	assert.equal((loafCss.match(/^\.loaf-paragraph-text\s*\{/gm) ?? []).length, 1);
	assert.match(loafCss, /:is\(button, \.loaf-button\):hover:not\(:disabled, \.loaf-disabled, \[aria-disabled='true'\]\)/);
});

test('PickerItem resets image status by source and ignores stale image events', () => {
	const source = read('../src/lib/components/dialog/PickerItem.svelte');
	compile(source, { filename: 'PickerItem.svelte' });
	assert.match(source, /\{#key imageSource\}\s*<img/);
	assert.equal((source.match(/if \(source === imageSource\)/g) ?? []).length, 2);
	assert.match(source, /onload=\{loaded\}/);
	assert.match(source, /onerror=\{failed\}/);
});

test('Popover reduced-motion override follows its transition and targets the animated container', () => {
	const source = read('../src/lib/components/misc/Popover.svelte');
	const transition = source.indexOf('transition:');
	const reducedMotion = source.indexOf('@media (prefers-reduced-motion: reduce)');
	assert.ok(transition >= 0 && reducedMotion > transition);
	assert.match(source.slice(reducedMotion), /\.popover-container\s*\{\s*transition:\s*none;\s*will-change:\s*auto;/);
	assert.doesNotMatch(source.slice(reducedMotion), /\.popover\s*\{/);
});

test('Steps keeps its navigation within list-item content and carousel/tab animations respect reduced motion', () => {
	const steps = read('../src/lib/components/misc/Steps.svelte');
	compile(steps, { filename: 'Steps.svelte' });
	assert.match(steps, /<li[\s\S]*?<div class="steps__body">[\s\S]*?<nav class="steps__buttons"/);
	const carousel = read('../src/lib/components/inputs-and-buttons/Carousel.svelte');
	assert.match(carousel, /transition: transform var\(--loaf-duration-glide\) var\(--loaf-ease-fluid\)/);
	assert.match(carousel, /prefers-reduced-motion: reduce[\s\S]*\.carousel__track\s*\{\s*transition: none/);
	assert.match(carousel, /prefers-reduced-motion: reduce[\s\S]*\.carousel__slide--active\s*\{\s*animation: none/);
	const navTab = read('../src/lib/components/nav/NavTab.svelte');
	assert.match(navTab, /prefers-reduced-motion: reduce/);
	assert.match(navTab, /matches \? 'instant' : 'smooth'/);
	assert.match(navTab, /\.navbar-tab\.active\s*\{\s*animation:\s*none;/);
});
