import { expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Input from '../src/lib/components/inputs-and-buttons/Input.svelte';
import Selector from '../src/lib/components/inputs-and-buttons/Selector.svelte';
import Toggle from '../src/lib/components/inputs-and-buttons/Toggle.svelte';
import LinkConsumer from './fixtures/link-consumer.svelte';

it('uses Link href for its destination and default title while preserving customization', async () => {
	const target = document.createElement('div');
	const instance = flushSync(() => mount(LinkConsumer, { target }));
	const links = target.querySelectorAll('a');
	expect(links[0].getAttribute('href')).toBe('/docs/');
	expect(links[0].getAttribute('title')).toBe('/docs/');
	expect(links[0].classList.contains('consumer-link')).toBe(true);
	expect(links[0].getAttribute('style')).toContain('font-weight: 700');
	expect(links[1].getAttribute('href')).toBe('/gallery/');
	expect(links[1].getAttribute('title')).toBe('component gallery');
	await unmount(instance);
});

it('applies native ARIA and availability props to the actual input', async () => {
	const target = document.createElement('div');
	const instance = flushSync(() => mount(Input, {
		target,
		props: { placeholder: '', multiline: true, minWidth: '12rem', 'aria-label': 'Project notes', 'aria-describedby': 'notes-help' }
	}));
	const control = target.querySelector('textarea')!;
	expect(control.getAttribute('aria-label')).toBe('Project notes');
	expect(control.getAttribute('aria-describedby')).toBe('notes-help');
	expect(target.querySelector('.input-wrapper')?.getAttribute('style')).toContain('--min-width: 12rem');
	await unmount(instance);
});

it('keeps Toggle checked state separate from disabled interaction', async () => {
	const target = document.createElement('div');
	const onClick = vi.fn();
	const instance = flushSync(() => mount(Toggle, {
		target,
		props: { label: 'Build notifications', checked: true, disabled: true, fullWidth: true, onclick: onClick }
	}));
	const control = target.querySelector('button[role="switch"]') as HTMLButtonElement;
	expect(control.getAttribute('aria-checked')).toBe('true');
	expect((control as HTMLButtonElement).disabled).toBe(true);
	expect(control.textContent).toContain('Build notifications');
	expect(control.classList.contains('full')).toBe(true);
	control.click();
	expect(onClick).not.toHaveBeenCalled();
	await unmount(instance);
});

it('reports Selector value changes while keeping selected bindable state current', async () => {
	const target = document.createElement('div');
	const onValueChange = vi.fn();
	const instance = flushSync(() => mount(Selector, {
		target,
		props: {
			label: 'Reading status',
			'aria-label': 'Reading status',
			'aria-describedby': 'status-help',
			options: [{ value: 'later', label: 'Read later' }, { value: 'now', label: 'Reading now' }],
			selected: 'later',
			onValueChange
		}
	}));
	const trigger = target.querySelector('button.selector-button') as HTMLButtonElement;
	expect(trigger.getAttribute('aria-label')).toBe('Reading status');
	expect(trigger.getAttribute('aria-describedby')).toBe('status-help');
	expect(trigger.textContent).toContain('Reading status');
	trigger.click();
	await Promise.resolve();
	flushSync();
	const option = target.querySelector('[role="option"]') as HTMLButtonElement;
	option.click();
	flushSync();
	expect(onValueChange).toHaveBeenCalledWith('later');
	expect(target.querySelector('.current-value')?.textContent).toBe('Read later');
	await unmount(instance);
});
