import type { Component } from 'svelte';
import * as library from '$lib/index.js';
import entrypoint from '$lib/index.ts?raw';
import sampleImage from '$lib/assets/emotions/hello.png';

export type JsonValue = string | number | boolean | null | JsonGroup;
export type JsonGroup = { [key: string]: JsonValue } | JsonValue[];
export type Props = { [key: string]: JsonValue };

// Follow the public entry point's Svelte re-exports, not every file or function in the package.
export const componentNames = Array.from(
	entrypoint.matchAll(/export\s*\{\s*default\s+as\s+(\w+)\s*\}\s*from\s*['"][^'"]+\.svelte['"]/g),
	([, name]) => name
).sort();

export function getComponent(name: string) {
	return componentNames.includes(name)
		? (library as unknown as Record<string, Component<Record<string, unknown>>>)[name]
		: undefined;
}

const options = [{ label: 'paper', value: 'paper' }, { label: 'hardcover', value: 'hardcover' }];
const items = [{ id: 'read', label: 'read the first chapter' }, { id: 'notes', label: 'write a few notes' }];
const link = { label: 'reading list', href: '#reading-list' };
const dialog = { id: 'lab-dialog', open: true, dismissible: true };

// These are starting values, not an inclusion list. New exports appear with the extra props editor.
export const samples: Record<string, Props> = {
	Basket: { children: 'a space for your reading list' },
	Card: { title: 'reading list', description: 'a few books to come back to', subtitle: 'saved for later', variant: 'bordered', padded: true },
	Callout: { title: 'before you start', variant: 'tip', children: 'save a copy so you can come back later.' },
	Carousel: { id: 'lab-carousel', defaultSelected: 0, items: [{ title: 'first edition', description: 'a small collection', imageSrc: sampleImage }, { title: 'second edition', description: 'new stories' }] },
	ChatMessage: { author: 'wheat', timestamp: '14:03', datetime: '14:03', text: 'i added a few books to the **reading list**.' },
	Checklist: { legend: 'reading notes', items, value: ['read'], summary: true, disabled: false, required: false, readonly: false },
	Codeblock: { title: 'hello.ts', code: 'const book = "a short story";', language: 'typescript' },
	Codegroup: { entries: [{ label: 'npm', code: 'npm install', language: 'bash' }, { label: 'pnpm', code: 'pnpm install', language: 'bash' }] },
	ColorPicker: { value: '#4273FA', 'aria-label': 'cover color', disabled: false, readonly: false, invalid: false },
	Contact: { href: '#reading-list', 'aria-label': 'reading list' },
	DialogContainer: { ...dialog, 'aria-label': 'reading list', children: 'this is the dialog content.' },
	Emoticon: { src: sampleImage, size: 'medium', alt: 'a friendly wave' },
	Field: { label: 'book title', description: 'you can change this later', error: '', required: false },
	FieldDescription: { children: 'you can change the title later.' },
	FieldLabel: { children: 'book title' },
	Flavor: { colors: { '--loaf-accent': '#a54a63' }, children: 'a button with a local accent' },
	FlavorPicker: { title: 'flavors', description: 'pick your favorite', pickerOnly: false, disabled: false,
		flavors: [{ name: 'paper', isDark: false, cssVariables: { '--loaf-accent': '#a54a63' } }, { name: 'ink', isDark: true, cssVariables: { '--loaf-accent': '#8ca9ec' } }] },
	FormField: { label: 'book title', hint: 'you can change this later', required: false, long: false },
	GitHubStars: { repository: 'ciabi/loafkit', count: 42 },
	Input: { value: '', placeholder: 'a short story', 'aria-label': 'book title', multiline: false, disabled: false, readonly: false, required: false },
	Loaf: { children: 'a space for your reading list' },
	Markdown: { source: '### reading notes\n\n- a short story\n- a book of poems' },
	Navbar: { position: 'top' },
	NavbarLogo: { src: sampleImage, alt: 'reading room' },
	NavTab: { ...link, layout: 'horizontal', active: true },
	OnThisPage: { title: 'on this page', headings: [{ id: 'reading-list', text: 'reading list', depth: 2 }, { id: 'notes', text: 'notes', depth: 2 }] },
	PageContainer: { pageId: 'lab-reading-list', maxWidth: '32rem', children: 'your reading list lives here.' },
	Pagination: { label: 'reading list pages', previous: { label: 'chapter 1', href: '#chapter-1' }, next: { label: 'chapter 3', href: '#chapter-3' }, sticky: false, children: 'chapter 2 of 3' },
	PickerDialogView: { ...dialog, title: 'pick a cover', description: 'choose a cover for the reading list', items: [{ label: 'original cover', imageSrc: sampleImage }], buttons: [{ label: 'done', main: true }] },
	Popover: { id: 'lab-popover', title: 'reading notes', description: 'a place to keep your favorite lines', expanded: true, dismissible: true, children: 'keep a note for the next chapter.' },
	PricingCards: { plans: [{ id: 'paper', name: 'paper', price: '$4', billing: 'per month', features: [{ name: 'saved reading lists' }] }] },
	Profile: { name: 'reading room', src: sampleImage },
	Selector: { label: 'edition', options, selected: 'paper', searchable: false, disabled: false, fullWidth: true },
	Slider: { label: 'reading progress', value: 25, min: 0, max: 100, step: 1, showInput: true, variant: 'default', disabled: false },
	SmallDialogView: { ...dialog, title: 'save reading list?', bodyText: 'you can come back to it later.', leftAligned: false, buttons: [{ label: 'save', main: true }] },
	Steps: { steps: [{ id: 'draft', title: 'draft the list' }, { id: 'save', title: 'save it' }], variant: 'list', showStepButtons: true },
	SubNav: { label: 'reading room', items: [link], currentPath: '#reading-list' },
	Switcher: { options, selected: 'paper', description: 'pick an edition', fullWidth: false, disabled: false },
	Table: { caption: 'reading list', headings: ['book', 'status'], rows: [['a short story', 'reading'], ['a book of poems', 'saved']] },
	Tags: { tags: [{ name: 'fiction' }, { name: 'saved for later' }] },
	Toggle: { label: 'remind me to read', checked: false, disabled: false, readonly: false, fullWidth: false },
	URLButton: { label: 'Loafkit', displayUrl: 'github.com/ciabi/loafkit', href: 'https://github.com/ciabi/loafkit', imageSrc: sampleImage }
};

export const choices: Record<string, Record<string, string[]>> = {
	Card: { variant: ['flat', 'bordered', 'elevated', 'ghost'] },
	Callout: { variant: ['info', 'tip', 'warning', 'danger'] },
	Emoticon: { size: ['small', 'medium', 'large'] },
	Navbar: { position: ['top', 'bottom', 'left', 'right', 'left-top', 'left-bottom', 'right-top', 'right-bottom'] },
	NavTab: { layout: ['horizontal', 'vertical'] },
	Slider: { variant: ['default', 'bulky'] },
	Steps: { variant: ['focused', 'list', 'horizontal'] }
};

export const defaultComponent = componentNames.includes('Pagination') ? 'Pagination' : componentNames[0];
