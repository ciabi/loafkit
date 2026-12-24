import { get, writable, type Writable } from 'svelte/store';
import { applyFlavor, flavorDefinitions, getFlavor } from './flavor-registry.js';

function browserWritable<T>(initial: T): Writable<T> {
	const { subscribe, set, update } = writable(initial);
	return {
		subscribe,
		set(value) {
			if (typeof window !== 'undefined') set(value);
		},
		update(updater) {
			if (typeof window !== 'undefined') update(updater);
		}
	};
}

export const flavor = browserWritable('');
export const flavorType = browserWritable<'light' | 'dark'>('light');

let storageKey: string | undefined;

export function initializeFlavors(options: { defaultFlavor?: string; storageKey?: string } = {}): void {
	const { defaultFlavor } = options;

	if (defaultFlavor && !getFlavor(defaultFlavor)) {
		throw new Error(`Unknown default flavor "${defaultFlavor}"`);
	}
	if (typeof window === 'undefined') return;

	storageKey = options.storageKey;
	let selectedFlavor = defaultFlavor;
	if (storageKey) {
		try {
			const savedFlavor = window.localStorage.getItem(storageKey);
			if (savedFlavor && getFlavor(savedFlavor)) selectedFlavor = savedFlavor;
		} catch {
			// Storage can be unavailable; the configured default still applies.
		}
	}

	if (selectedFlavor) flavor.set(selectedFlavor);
}

flavor.subscribe((name) => {
	if (!name) return;
	const definition = getFlavor(name);
	if (!definition) return;

	flavorType.set(definition.isDark ? 'dark' : 'light');
	applyFlavor(name);

	if (storageKey) {
		try {
			window.localStorage.setItem(storageKey, name);
		} catch {
			// The in-memory selection still works without storage.
		}
	}
});

flavorDefinitions.subscribe((definitions) => {
	const name = get(flavor);
	const selected = definitions.find((definition) => definition.name === name);
	if (selected) flavorType.set(selected.isDark ? 'dark' : 'light');
});
