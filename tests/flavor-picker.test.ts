import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import { get } from 'svelte/store';
import FlavorPicker from '../src/lib/components/nav/FlavorPicker.svelte';
import { registerFlavor, unregisterFlavor } from '../src/lib/state/flavor-registry.js';
import { flavor, initializeFlavors } from '../src/lib/state/flavors.js';
import { flavorPickerVisible } from '../src/lib/state/flavor-picker-visibility.js';

let instance: ReturnType<typeof mount>;
afterEach(async () => {
	if (instance) await unmount(instance);
	for (const name of ['test light', 'test dark', 'inline light', 'inline dark']) unregisterFlavor(name);
	flavorPickerVisible.set(false);
	vi.restoreAllMocks();
});

it('closes from its trigger and restores trigger focus on Escape without changing the selection', async () => {
	registerFlavor({ name: 'test light', description: 'A registered palette', iconSrc: '', isDark: false, cssVariables: { '--loaf-surface': '#fafafa' } });
	initializeFlavors({ defaultFlavor: 'test light', storageKey: 'picker-toggle-test' });
	flushSync(() => { instance = mount(FlavorPicker, { target: document.body }); });
	const trigger = document.querySelector<HTMLButtonElement>('#flavor-picker-button')!;
	const popover = document.querySelector('#flavor-picker__popover')!;
	trigger.click();
	await tick();
	expect(popover.getAttribute('aria-hidden')).toBe('false');
	pointer(trigger, 'pointerdown', 'mouse');
	trigger.click();
	await tick();
	expect(popover.getAttribute('aria-hidden')).toBe('true');
	expect(get(flavor)).toBe('test light');

	trigger.click();
	await tick();
	trigger.focus();
	document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));
	await tick();
	expect(popover.getAttribute('aria-hidden')).toBe('true');
	expect(document.activeElement).toBe(trigger);
	expect(get(flavor)).toBe('test light');
});

it('renders pickerOnly inline, filters flavors and delegates controlled selection', async () => {
	const definitions = [
		{ name: 'inline light', description: 'A light local palette', iconSrc: '', isDark: false },
		{ name: 'inline dark', description: 'A dark local palette', iconSrc: '', isDark: true }
	].map((definition) => ({
		...definition,
		cssVariables: {
			'--loaf-surface': definition.isDark ? '#111111' : '#fafafa',
			'--loaf-text': definition.isDark ? '#fafafa' : '#111111',
			'--loaf-accent': '#4273fa',
			'--loaf-surface-secondary': '#888888'
		}
	}));
	definitions.forEach(registerFlavor);
	const onSelect = vi.fn();
	const apply = vi.spyOn(flavor, 'set');
	flushSync(() => {
		instance = mount(FlavorPicker, {
			target: document.body,
			props: { pickerOnly: true, selected: 'inline dark', onSelect }
		});
	});
	expect(document.querySelector('#flavor-picker')).toBeNull();
	expect(document.querySelector('#flavor-picker-button')).toBeNull();
	expect(document.querySelector('#flavor-picker-popover')).toBeNull();
	expect(document.querySelector('.flavor-picker--inline')).not.toBeNull();
	const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.flavor-picker__row')];
	const [light, dark] = rows();
	expect(dark.getAttribute('aria-pressed')).toBe('true');
	expect(light.getAttribute('aria-pressed')).toBe('false');
	expect(document.querySelector('input[aria-label="Search flavors"]')).not.toBeNull();

	const search = document.querySelector<HTMLInputElement>('input[aria-label="Search flavors"]')!;
	search.value = 'dark local';
	search.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(rows().map((row) => row.getAttribute('aria-label'))).toEqual(['select inline dark flavor']);
	search.value = 'missing';
	search.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(rows()).toHaveLength(0);
	expect(document.querySelector('.flavor-picker__empty')?.textContent).toContain('No flavors match');

	search.value = '';
	search.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	const [touchLight] = rows();
	pointer(touchLight, 'pointerdown', 'touch');
	touchLight.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
	expect(onSelect).not.toHaveBeenCalled();
	pointer(touchLight, 'pointerdown', 'touch');
	touchLight.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
	await tick();
	expect(onSelect).toHaveBeenCalledExactlyOnceWith(definitions[0]);
	expect(apply).not.toHaveBeenCalled();
	const keyboardDark = rows()[1];
	keyboardDark.focus();
	keyboardDark.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }));
	keyboardDark.click();
	await tick();
	expect(onSelect).toHaveBeenCalledTimes(2);
	expect(onSelect).toHaveBeenLastCalledWith(definitions[1]);
	expect(apply).not.toHaveBeenCalled();
});

it('replaces registry choices with supplied definitions and never applies them globally', async () => {
	const registered = {
		name: 'test light', description: 'registered choice', iconSrc: '', isDark: false,
		cssVariables: { '--loaf-surface': '#ffffff' }
	};
	const supplied = {
		name: 'draft only', description: 'private preview palette', iconSrc: '', isDark: true,
		cssVariables: { '--loaf-surface': '#111111' }
	};
	registerFlavor(registered);
	const apply = vi.spyOn(flavor, 'set');
	const register = vi.spyOn(await import('../src/lib/state/flavor-registry.js'), 'registerFlavor');
	const onSelect = vi.fn();
	flushSync(() => {
		instance = mount(FlavorPicker, {
			target: document.body,
			props: { pickerOnly: true, flavors: [supplied], selected: supplied.name, onSelect }
		});
	});
	const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.flavor-picker__row')];
	const search = document.querySelector<HTMLInputElement>('input[aria-label="Search flavors"]')!;
	search.value = 'private preview';
	search.dispatchEvent(new Event('input', { bubbles: true }));
	await tick();
	expect(rows()).toHaveLength(1);
	expect(rows()[0].getAttribute('aria-label')).toBe('select draft only flavor');
	expect(rows()[0].getAttribute('aria-pressed')).toBe('true');
	rows()[0].click();
	await tick();
	expect(onSelect).toHaveBeenCalledExactlyOnceWith(supplied);
	expect(apply).not.toHaveBeenCalled();
	expect(register).not.toHaveBeenCalled();
	expect(document.querySelector('.flavor-picker__description')?.textContent).toContain('private preview palette');

	await unmount(instance);
	flushSync(() => {
		instance = mount(FlavorPicker, { target: document.body, props: { pickerOnly: true, flavors: [supplied] } });
	});
	document.querySelector<HTMLButtonElement>('.flavor-picker__row')!.click();
	await tick();
	expect(apply).not.toHaveBeenCalled();
	expect(register).not.toHaveBeenCalled();

	await unmount(instance);
	flushSync(() => {
		instance = mount(FlavorPicker, { target: document.body, props: { pickerOnly: true, flavors: [] } });
	});
	expect(document.querySelectorAll('.flavor-picker__row')).toHaveLength(0);
	expect(document.querySelector('.flavor-picker__empty')).not.toBeNull();
});

function pointer(button: HTMLElement, type: string, pointerType: string) {
	const event = new Event(type, { bubbles: true });
	Object.assign(event, { pointerType });
	button.dispatchEvent(event);
}

it('previews independently, applies touch choices once, and preserves palette/persistence', async () => {
	for (const [name, surface, text] of [['test light', '#fafafa', '#111111'], ['test dark', '#111111', '#fafafa']]) {
		registerFlavor({ name, description: 'A registered palette', iconSrc: '', isDark: name === 'test dark', cssVariables: {
			'--loaf-surface': surface, '--loaf-text': text, '--loaf-accent': 'var(--loaf-text)', '--loaf-surface-secondary': '#888888'
		} });
	}
	initializeFlavors({ defaultFlavor: 'test light', storageKey: 'picker-test' });
	flavorPickerVisible.set(true);
	flushSync(() => { instance = mount(FlavorPicker, { target: document.body }); });
	const [light, dark] = [...document.querySelectorAll<HTMLButtonElement>('.flavor-picker__row')];
	expect(dark.style.getPropertyValue('--loaf-surface')).toBe('#111111');
	expect(dark.style.getPropertyValue('--loaf-accent')).toBe('var(--loaf-text)');
	expect(dark.querySelectorAll('.flavor-picker__palette i')).toHaveLength(3);
	pointer(dark, 'pointerenter', 'mouse'); await tick();
	expect(dark.classList.contains('flavor-picker__row--expanded')).toBe(true);
	expect(light.getAttribute('aria-pressed')).toBe('true');
	const apply = vi.spyOn(flavor, 'set');
	pointer(light, 'pointerdown', 'touch'); light.focus();
	light.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); await tick();
	expect(apply).not.toHaveBeenCalled();
	pointer(dark, 'pointerdown', 'touch'); dark.focus();
	dark.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); await tick();
	expect(apply).not.toHaveBeenCalled();
	pointer(dark, 'pointerdown', 'touch');
	dark.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); await tick();
	expect(apply).toHaveBeenCalledExactlyOnceWith('test dark');
	expect(localStorage.getItem('picker-test')).toBe('test dark');
	expect(dark.getAttribute('aria-pressed')).toBe('true');
	expect(document.querySelector('#flavor-picker__popover')?.getAttribute('aria-hidden')).toBe('false');
	light.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Tab' })); light.focus(); await tick();
	expect(light.classList.contains('flavor-picker__row--expanded')).toBe(true);
	light.click(); await tick();
	expect(apply).toHaveBeenCalledTimes(2);
	flavorPickerVisible.set(false); await tick();
	expect(dark.classList.contains('flavor-picker__row--expanded')).toBe(false);
});
