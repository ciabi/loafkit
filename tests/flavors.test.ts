import { afterEach, describe, expect, it } from 'vitest';
import { get } from 'svelte/store';
import { registerFlavor, unregisterFlavor } from '../src/lib/state/flavor-registry.js';
import { initializeFlavors, flavor, flavorType } from '../src/lib/state/flavors.js';

const firstFlavor = {
	name: 'test first',
	description: 'first test flavor',
	iconSrc: '/first.png',
	isDark: true,
	cssVariables: { '--loaf-accent': '#123456', '--loaf-info': '#123abc', '--loaf-test-only': '1rem' }
};

const secondFlavor = {
	name: 'test second',
	description: 'second test flavor',
	iconSrc: '/second.png',
	isDark: false,
	cssVariables: { '--loaf-accent': '#abcdef', '--loaf-info': '#fedcba' }
};

afterEach(() => {
	initializeFlavors();
	unregisterFlavor(firstFlavor.name);
	unregisterFlavor(secondFlavor.name);
	localStorage.clear();
});

describe('flavor configuration', () => {
	it('uses an explicit default and removes variables from the previous flavor', () => {
		registerFlavor(firstFlavor);
		registerFlavor(secondFlavor);

		initializeFlavors({ defaultFlavor: firstFlavor.name });
		expect(get(flavor)).toBe(firstFlavor.name);
		expect(get(flavorType)).toBe('dark');
		expect(document.documentElement.style.getPropertyValue('--loaf-test-only')).toBe('1rem');
		expect(document.documentElement.style.getPropertyValue('--loaf-info')).toBe('#123abc');
		expect(localStorage.length).toBe(0);

		flavor.set(secondFlavor.name);
		expect(get(flavorType)).toBe('light');
		expect(document.documentElement.style.getPropertyValue('--loaf-test-only')).toBe('');
		expect(document.documentElement.style.getPropertyValue('--loaf-accent')).toBe('#abcdef');
		expect(document.documentElement.style.getPropertyValue('--loaf-info')).toBe('#fedcba');
	});

	it('restores a saved flavor only when the app supplies a storage key', () => {
		registerFlavor(firstFlavor);
		registerFlavor(secondFlavor);
		localStorage.setItem('test-flavor', secondFlavor.name);

		initializeFlavors({ defaultFlavor: firstFlavor.name, storageKey: 'test-flavor' });
		expect(get(flavor)).toBe(secondFlavor.name);

		flavor.set(firstFlavor.name);
		expect(localStorage.getItem('test-flavor')).toBe(firstFlavor.name);
	});
});
