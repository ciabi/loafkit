import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';

const modules = new Map();

async function loadComponent(url) {
	if (modules.has(url.href)) return modules.get(url.href);
	let { code } = compile(readFileSync(url, 'utf8'), {
		filename: url.pathname,
		generate: 'server',
		css: 'injected'
	}).js;
	for (const match of [...code.matchAll(/from (['"])([^'"]+)\1/g)]) {
		const specifier = match[2];
		const resolved = specifier.endsWith('.svelte')
			? await loadComponent(new URL(specifier, url))
			: import.meta.resolve(specifier);
		code = code.replace(match[0], `from ${JSON.stringify(resolved)}`);
	}
	const resolved = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
	modules.set(url.href, resolved);
	return resolved;
}

const componentUrl = new URL('../src/lib/components/misc/LoveNote.svelte', import.meta.url);
const LoveNote = (await import(await loadComponent(componentUrl))).default;

function fixture(props = {}, navbar = '') {
	const { body, head } = render(LoveNote, { props });
	const dom = new JSDOM(
		`<!doctype html><head>${head}</head><body><div id="basket">${navbar}<main>${body}</main></div></body>`
	);
	const note = dom.window.document.querySelector('.lovenote-container');
	return { dom, note, style: dom.window.getComputedStyle(note) };
}

test('sticky=false keeps LoveNote in normal document flow', () => {
	const { dom, note, style } = fixture({ sticky: false });
	try {
		assert.equal(style.position, 'static');
		assert.equal(note.querySelector('a').href, 'https://ciabi.dev/');
	} finally {
		dom.window.close();
	}
});

test('the default fixed note has no navbar clearance without a bottom navbar', () => {
	const { dom, style } = fixture();
	try {
		assert.equal(style.position, 'fixed');
		assert.equal(style.left, '0px');
		assert.doesNotMatch(style.bottom, /--loaf-(?:mobile-)?navbar/);
	} finally {
		dom.window.close();
	}
});

for (const [name, navbar, lifted] of [
	['bottom navbar', '<nav class="navbar" data-position="bottom"></nav>', true],
	['top navbar', '<nav class="navbar" data-position="top"></nav>', false],
	['desktop side navbar', '<nav class="navbar" data-position="left-bottom"></nav>', false],
	['inline example navbar', '<nav class="navbar test" data-position="bottom"></nav>', false],
	['nested navbar', '<section><nav class="navbar" data-position="bottom"></nav></section>', false]
]) {
	test(`navbar clearance respects ${name}`, () => {
		const { dom, style } = fixture({}, navbar);
		try {
			assert.equal(style.bottom.includes('--loaf-navbar-height'), lifted);
		} finally {
			dom.window.close();
		}
	});
}

test('a bottom navbar does not position a non-sticky note', () => {
	const { dom, style } = fixture(
		{ sticky: false },
		'<nav class="navbar" data-position="bottom"></nav>'
	);
	try {
		assert.equal(style.position, 'static');
		assert.equal(style.bottom, 'auto');
	} finally {
		dom.window.close();
	}
});
