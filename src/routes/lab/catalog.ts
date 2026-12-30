import type { Component } from 'svelte';
import * as library from '$lib/index.js';
import schemas from 'virtual:loaf-lab-components';
export { schemas };
import sampleImage from '$lib/assets/emotions/strawhat.png';

export type JsonValue = string | number | boolean | null | JsonGroup;
export type JsonGroup = { [key: string]: JsonValue } | JsonValue[];
export type Props = { [key: string]: JsonValue };
export type PropSchema = {
	kind: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'json' | 'code';
	optional?: boolean;
	options?: string[];
	item?: PropSchema;
	fields?: Record<string, PropSchema>;
};

const componentNames = Object.keys(schemas);

// List only the pieces that belong to these compositions. Input is also useful on its own.
const families: Record<string, string[]> = {
	Navbar: ['NavbarLogo', 'NavTab'],
	Card: ['CardHeader', 'CardTitle', 'CardDescription', 'CardContent', 'CardFooter'],
	Switcher: ['SwitcherItem'],
	Field: ['FieldLabel', 'FieldDescription', 'Input']
};
const sharedParts = new Set(['Input']);
const supporting = new Set(Object.values(families).flat().filter((part) => !sharedParts.has(part)));
export const exampleNames = componentNames.filter((name) => !supporting.has(name));

export function exampleParts(name: string) {
	return [name, ...(families[name] ?? []).filter((part) => componentNames.includes(part))];
}

export const exampleOptions = exampleNames.map((name) => {
	const parts = exampleParts(name).slice(1);
	return { value: name, label: parts.length ? `${name} (${parts.join(', ')})` : name };
});

export function exampleDefaults(name: string): Record<string, Props> {
	const props = Object.fromEntries(exampleParts(name).map((part) => [part, structuredClone(samples[part] ?? {})]));
	if (name === 'Field' && props.Input) {
		delete props.Input['aria-label'];
		delete props.Input.required;
	}
	return props;
}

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
	Card: { variant: 'bordered', padded: true },
	CardHeader: { children: '' },
	CardTitle: { children: 'reading list', level: 3 },
	CardDescription: { children: 'a few books to come back to' },
	CardContent: { children: 'a short story and a book of poems' },
	CardFooter: { children: 'saved for later' },
	Callout: { title: 'before you start', variant: 'tip', children: 'save a copy so you can come back later.' },
	Carousel: { id: 'lab-carousel', defaultSelected: 0, visibleItems: 2, items: [{ title: 'first edition', description: 'a small collection', imageSrc: sampleImage }, { title: 'second edition', description: 'new stories' }, { title: 'third edition', description: 'more to read' }] },
	ChatMessage: { author: 'wheat', timestamp: '14:03', datetime: '14:03', text: 'i added a few books to the **reading list**.' },
	Checklist: { legend: 'reading notes', items, value: ['read'], summary: true, disabled: false, required: false, readonly: false },
	Codeblock: { title: 'hello.ts', code: 'const book = "a short story";', language: 'typescript' },
	Codegroup: { entries: [{ label: 'npm', code: 'npm install', language: 'bash' }, { label: 'pnpm', code: 'pnpm install', language: 'bash' }] },
	ColorPicker: { value: '#4273FA', 'aria-label': 'cover color', disabled: false, readonly: false, invalid: false },
	Contact: { href: '#reading-list', 'aria-label': 'reading list' },
	DialogContainer: { ...dialog, 'aria-label': 'reading list', children: 'this is the dialog content.' },
	Emoticon: { src: sampleImage, size: 'medium', alt: 'a friendly wave' },
	Field: { error: '', required: false },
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
	NavTab: { ...link,  active: true },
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
	Switcher: { selected: 'paper', description: 'pick an edition', 'aria-label': 'edition', fullWidth: false, disabled: false },
	SwitcherItem: { value: 'paper', children: 'paper', disabled: false },
	Table: { caption: 'reading list', headings: ['book', 'status'], rows: [['a short story', 'reading'], ['a book of poems', 'saved']] },
	Tags: { tags: [{ name: 'fiction' }, { name: 'saved for later' }] },
	Toggle: { label: 'remind me to read', checked: false, disabled: false, readonly: false, fullWidth: false },
	URLButton: { label: 'Loafkit', displayUrl: 'github.com/ciabi/loafkit', href: 'https://github.com/ciabi/loafkit', imageSrc: sampleImage }
};

export const defaultComponent = exampleNames.includes('Pagination') ? 'Pagination' : exampleNames[0];
