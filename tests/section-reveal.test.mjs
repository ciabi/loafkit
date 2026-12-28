import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { reveal } from '../src/lib/site/shell/reveal.ts';

function fixture({ reduced = false, visible = false, observer = true } = {}) {
	const dom = new JSDOM('<section><button>an action</button></section>');
	const node = dom.window.document.querySelector('section');
	const listeners = new Set();
	const media = {
		matches: reduced,
		addEventListener: (_name, listener) => listeners.add(listener),
		removeEventListener: (_name, listener) => listeners.delete(listener)
	};
	dom.window.matchMedia = () => media;
	node.getBoundingClientRect = () => ({ top: visible ? 50 : 1200, bottom: visible ? 250 : 1500 });
	let instance;
	if (observer) {
		dom.window.IntersectionObserver = class {
			constructor(callback) {
				this.callback = callback;
				this.disconnected = false;
				// eslint-disable-next-line @typescript-eslint/no-this-alias -- the test needs a handle on the instance it constructed
				instance = this;
			}
			observe() {}
			disconnect() {
				this.disconnected = true;
			}
		};
	}
	const action = reveal(node);
	return { dom, node, action, media, listeners, observer: instance };
}

for (const [name, options] of [
	['reduced motion', { reduced: true }],
	['no observer support', { observer: false }],
	['initially visible content', { visible: true }]
]) {
	test(`${name} leaves content visible without a second reveal`, () => {
		const { dom, node, action } = fixture(options);
		try {
			assert.equal(action, undefined);
			assert.equal(node.dataset.reveal, undefined);
			assert.equal(node.classList.contains('site-reveal'), false);
		} finally {
			dom.window.close();
		}
	});
}

test('an offscreen section reveals once and disconnects its observer', () => {
	const { dom, node, action, observer, listeners } = fixture();
	try {
		assert.equal(node.dataset.reveal, 'pending');
		observer.callback([{ isIntersecting: false }]);
		assert.equal(node.dataset.reveal, 'pending');
		observer.callback([{ isIntersecting: true }]);
		assert.equal(node.dataset.reveal, 'shown');
		assert.equal(observer.disconnected, true);
		assert.equal(listeners.size, 0);
	} finally {
		action.destroy();
		dom.window.close();
	}
});

test('keyboard focus reveals content immediately', () => {
	const { dom, node, action, observer } = fixture();
	try {
		node.querySelector('button').focus();
		assert.equal(node.dataset.reveal, 'shown');
		assert.equal(observer.disconnected, true);
	} finally {
		action.destroy();
		dom.window.close();
	}
});

test('enabling reduced motion reveals pending content', () => {
	const { dom, node, action, observer, listeners } = fixture();
	try {
		for (const listener of listeners) listener({ matches: true });
		assert.equal(node.dataset.reveal, 'shown');
		assert.equal(observer.disconnected, true);
	} finally {
		action.destroy();
		dom.window.close();
	}
});

test('teardown removes pending styles and subscriptions', () => {
	const { dom, node, action, observer, listeners } = fixture();
	try {
		action.destroy();
		assert.equal(node.dataset.reveal, undefined);
		assert.equal(node.classList.contains('site-reveal'), false);
		assert.equal(observer.disconnected, true);
		assert.equal(listeners.size, 0);
	} finally {
		dom.window.close();
	}
});
