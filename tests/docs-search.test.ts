import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import { highlightMatches, searchDocs, searchText, type SearchEntry } from '../src/docs/search';
import DocsSearch from '../src/docs/presentation/docs-search.svelte';

const entries: SearchEntry[] = [
	{ title: 'Input', section: 'forms', heading: '', href: '/docs/components/input/', text: 'enter a value.' },
	{ title: 'Field', section: 'forms', heading: 'hint and error together', href: '/docs/components/field/#hint-and-error-together', text: 'connect Input with aria-describedby and persistent validation errors.' },
	{ title: 'Other', section: 'forms', heading: 'Input', href: '/docs/other/#input', text: 'body mentions input.' }
];

describe('local docs matching', () => {
	it('ranks exact titles and headings above body, normalizes case and combines words', () => {
		const inputResults = searchDocs(entries, ' INPUT ');
		expect(inputResults.map((result) => result.entry.title)).toEqual(['Input', 'Other', 'Field']);
		expect(inputResults[0].kind).toBe('doc');
		expect(inputResults[0].children).toHaveLength(0);
		expect(inputResults[1].kind).toBe('content');
		expect(searchDocs(entries, 'ARIA-describedby persistent')[0].entry.href).toContain('#hint-and-error-together');
		expect(searchDocs(entries, '   ')).toEqual([]);
		expect(searchDocs(entries, 'nothing here')).toEqual([]);
	});
	it('keeps real matching sections beneath matching docs and title queries free of heading duplicates', () => {
		const groupedEntries: SearchEntry[] = [
			{ title: 'Loaf', section: 'guide', heading: '', href: '/docs/loaf/', text: 'overview of the toolkit.' },
			{ title: 'Loaf', section: 'guide', heading: 'getting started', href: '/docs/loaf/#getting-started', text: 'Loaf provides a preset.' },
			{ title: 'Loaf', section: 'guide', heading: 'the API', href: '/docs/loaf/#the-api', text: 'configure the parser with a parser option.' }
		];
		const titleMatch = searchDocs(groupedEntries, 'Loaf');
		expect(titleMatch).toHaveLength(1);
		expect(titleMatch[0].kind).toBe('doc');
		expect(titleMatch[0].children).toHaveLength(0);
		const grouped = searchDocs(groupedEntries, 'parser option');
		expect(grouped[0].kind).toBe('content');
		expect(grouped[0].entry.href).toBe('/docs/loaf/#the-api');
	});
	it('removes scripts, styles, frontmatter, code fences and markup while preserving API terms', () => {
		expect(searchText('---\ntitle: hidden\n---\n<script>secret()</script><style>.hidden{}</style>\n```svelte\nexample()\n```\n## use `aria-describedby`\n<p>visible [label](/docs/)</p> {state}')).toBe('use aria-describedby visible label');
	});
	it('highlights literal query terms case-insensitively, merges overlaps and leaves cleared text plain', () => {
		const matched = (text: string, query: string) => highlightMatches(text, query).filter((segment) => segment.matched).map((segment) => segment.text);
		expect(matched('Field and field', 'fIeLd')).toEqual(['Field', 'field']);
		expect(matched('A custom flavor setup', 'CUSTOM setup')).toEqual(['custom', 'setup']);
		expect(matched('C++ parser (x)', 'c++ (X)')).toEqual(['C++', '(x)']);
		expect(matched('aaaa', 'aaa aa')).toEqual(['aaaa']);
		expect(highlightMatches('Field', '')).toEqual([{ text: 'Field', matched: false }]);
	});
});

let instance: ReturnType<typeof mount> | undefined;
afterEach(async () => { if (instance) await unmount(instance); instance = undefined; vi.useRealTimers(); });

it('opens with a labeled focused query, renders escaped links, and restores focus after Escape dismissal', async () => {
	vi.useFakeTimers();
	instance = mount(DocsSearch, { target: document.body, props: { entries } });
	flushSync();
	const trigger = document.querySelector('button')!;
	trigger.focus();
	flushSync(() => trigger.click());
	await tick();
	await tick();
	const input = document.querySelector('input')!;
	expect(document.activeElement).toBe(input);
	expect(document.querySelector('label')!.htmlFor).toBe(input.id);
	expect(document.querySelector('[role=status]')!.textContent).toContain('find a component');
	flushSync(() => { input.value = 'persistent'; input.dispatchEvent(new Event('input', { bubbles: true })); });
	expect(document.querySelector('nav a')!.getAttribute('href')).toBe(entries[1].href);
	flushSync(() => { input.value = '<img>'; input.dispatchEvent(new Event('input', { bubbles: true })); });
	expect(document.querySelector('[role=status]')!.textContent).toContain('no matches');
	document.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
	await vi.advanceTimersByTimeAsync(200);
	expect(document.querySelector('dialog')!.open).toBe(false);
	expect(document.activeElement).toBe(trigger);
});

it('renders a doc and its matching section with doc-only titles and accurate visible counts', async () => {
	const grouped: SearchEntry[] = [
		{ title: 'Field', section: 'forms', heading: '', href: '/docs/components/field/', text: 'connect help with aria-describedby.' },
		{ title: 'Field', section: 'forms', heading: 'hint and error together', href: '/docs/components/field/#hint-and-error-together', text: 'connect a hint with aria-describedby.' }
	];
	instance = mount(DocsSearch, { target: document.body, props: { entries: grouped } });
	flushSync();
	flushSync(() => document.querySelector('button')!.click());
	await tick();
	const input = document.querySelector('input')!;
	flushSync(() => { input.value = 'aria-describedby'; input.dispatchEvent(new Event('input', { bubbles: true })); });
	const links = [...document.querySelectorAll('nav a')];
	expect(links.map((link) => link.querySelector('strong')?.textContent)).toEqual(['Field', 'Field']);
	expect(links.map((link) => link.getAttribute('href'))).toEqual(grouped.map((entry) => entry.href));
	expect(links[0].querySelector('.docs-search__icon')).toBeTruthy();
	expect(links[1].querySelector('.docs-search__icon')).toBeTruthy();
	expect([...document.querySelectorAll('nav mark')].map((mark) => mark.textContent)).toEqual(['aria-describedby', 'aria-describedby']);
	expect(document.querySelector('[role=status]')!.textContent).toContain('2 results');
	flushSync(() => { input.value = 'fIeLd'; input.dispatchEvent(new Event('input', { bubbles: true })); });
	expect(document.querySelector('nav strong mark')?.textContent).toBe('Field');
	flushSync(() => { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); });
	expect(document.querySelectorAll('nav mark')).toHaveLength(0);
});

it('ignores typing and other open dialogs, then accepts Ctrl+K outside controls', async () => {
	instance = mount(DocsSearch, { target: document.body, props: { entries } });
	flushSync();
	const input = document.createElement('input'); document.body.append(input);
	input.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	await tick(); expect(document.querySelector('dialog')!.open).toBe(false);
	const other = document.createElement('dialog'); other.setAttribute('open', ''); document.body.append(other);
	window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
	await tick(); expect(document.querySelector('dialog')!.open).toBe(false);
	other.remove();
	window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
	await tick(); expect(document.querySelector('dialog')!.open).toBe(true);
});
