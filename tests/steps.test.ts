import { expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import StepsConsumer from './fixtures/steps-consumer.svelte';
import StepButtonsConsumer from './fixtures/steps-buttons-consumer.svelte';

it('supports step selection buttons in focused mode', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => { instance = mount(StepButtonsConsumer, { target }); });
	const buttons = target.querySelectorAll('.steps__buttons button');
	expect(buttons).toHaveLength(2);
	expect(buttons[0].getAttribute('aria-current')).toBe('step');
	(buttons[1] as HTMLButtonElement).click();
	await tick();
	expect(target.querySelector('[aria-current="step"]')?.textContent).toContain('Ready');
	await unmount(instance!);
	target.remove();
});

it('preserves mounted child drafts as the consumer changes focused steps', async () => {
	const target = document.createElement('div');
	document.body.append(target);
	let instance: ReturnType<typeof mount>;
	flushSync(() => { instance = mount(StepsConsumer, { target }); });
	const input = target.querySelector('input')!;
	input.value = 'Remember water';
	target.querySelector('button')!.click();
	await tick();
	expect(input.closest('li')!.hidden).toBe(true);
	expect(target.querySelector('[aria-current="step"]')!.textContent).toContain('Ready');
	target.querySelector('button')!.click();
	await tick();
	expect(input.closest('li')!.hidden).toBe(false);
	expect(target.querySelector('input')).toBe(input);
	expect(input.value).toBe('Remember water');
	await unmount(instance!);
});
