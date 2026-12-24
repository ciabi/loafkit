import { readonly, writable } from 'svelte/store';
import type { FlavorDefinition } from '../types/flavor-definition.js';

const flavors = new Map<string, FlavorDefinition>();
type Declaration = { value: string; priority: string };
const appliedVariables = new Map<string, { previous: Declaration; applied: Declaration }>();
const definitionsStore = writable<FlavorDefinition[]>([]);
export const flavorDefinitions = readonly(definitionsStore);

function copyFlavor(definition: FlavorDefinition): FlavorDefinition {
	return {
		...definition,
		cssVariables: { ...definition.cssVariables }
	};
}

export function registerFlavor(definition: FlavorDefinition): void {
	registerFlavors([definition]);
}

export function registerFlavors(definitions: FlavorDefinition[]): void {
	if (!definitions.length) return;
	const entries = definitions.map((definition) => {
		if (!definition.name.trim()) throw new Error('Flavor name cannot be empty');
		if (Object.keys(definition.cssVariables).length === 0) {
			throw new Error(`Flavor "${definition.name}" must have CSS variables`);
		}
		return copyFlavor(definition);
	});
	for (const definition of entries) flavors.set(definition.name, definition);
	// The initial selection can already be present in the document's head markup.
	const active = typeof document !== 'undefined' && document.documentElement.getAttribute('data-flavor');
	if (active && entries.some((definition) => definition.name === active)) applyFlavor(active);
	definitionsStore.set(listFlavors());
}

export function listFlavors(): FlavorDefinition[] {
	return Array.from(flavors.values(), copyFlavor);
}

export function getFlavor(name: string): FlavorDefinition | undefined {
	const definition = flavors.get(name);
	return definition ? copyFlavor(definition) : undefined;
}

export function unregisterFlavor(name: string): boolean {
	const removed = flavors.delete(name);
	if (removed) definitionsStore.set(listFlavors());
	return removed;
}

function readDeclaration(style: CSSStyleDeclaration, key: string): Declaration {
	return { value: style.getPropertyValue(key), priority: style.getPropertyPriority(key) };
}

function stillOwns(style: CSSStyleDeclaration, key: string, applied: Declaration): boolean {
	const current = readDeclaration(style, key);
	return current.value === applied.value && current.priority === applied.priority;
}

export function applyFlavor(name: string): boolean {
	const definition = flavors.get(name);
	if (!definition) return false;

	const root = typeof document !== 'undefined' ? document.documentElement : null;
	if (!root) return false;

	for (const [key, { previous, applied }] of appliedVariables) {
		if (Object.hasOwn(definition.cssVariables, key)) continue;
		if (stillOwns(root.style, key, applied)) {
			root.style.setProperty(key, previous.value, previous.priority);
		}
		appliedVariables.delete(key);
	}
	for (const [key, value] of Object.entries(definition.cssVariables)) {
		if (!key.startsWith('--') || typeof value !== 'string') continue;
		const tracked = appliedVariables.get(key);
		if (tracked && !stillOwns(root.style, key, tracked.applied)) continue;
		const previous = tracked?.previous ?? readDeclaration(root.style, key);
		root.style.setProperty(key, value);
		appliedVariables.set(key, { previous, applied: readDeclaration(root.style, key) });
	}
	root.setAttribute('data-flavor', name);
	root.setAttribute('data-flavor-type', definition.isDark ? 'dark' : 'light');
	return true;
}
