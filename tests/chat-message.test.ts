import { expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import ChatMessage from '../src/lib/components/misc/ChatMessage.svelte';
import TeamChat from '../src/lib/site/team-chat.svelte';
import Consumer from './fixtures/chat-message-consumer.svelte';

it('renders author, initial, safe Markdown and native customization', async () => {
	const target = document.createElement('div');
	const instance = mount(ChatMessage, { target, props: {
		author: 'Sin', text: '**hello** <img src="x" onerror="alert(1)"><script>alert(1)</script>',
		class: 'custom', style: 'max-width: 100%;', id: 'message', timestamp: 'Just now'
	} });
	flushSync();
	expect(target.querySelector('.chat-message__avatar')?.textContent).toBe('S');
	expect(target.querySelector('strong')?.textContent).toBe('Sin');
	expect(target.querySelector('.markdown strong')?.textContent).toBe('hello');
	expect(target.querySelector('script, [onerror]')).toBeNull();
	expect(target.querySelector('#message.custom')?.getAttribute('style')).toContain('max-width: 100%');
	expect(target.querySelector('time')).toBeNull();
	expect(target.textContent).toContain('Just now');
	await unmount(instance);
});

it('supports image, semantic timestamp, content override and consumer actions', async () => {
	const target = document.createElement('div');
	const instance = mount(Consumer, { target }); flushSync();
	expect(target.querySelector('img')?.getAttribute('src')).toBe('/avatar.png');
	expect(target.querySelector('img')?.getAttribute('alt')).toBe('');
	expect(target.querySelector('time')?.getAttribute('datetime')).toBe('2026-11-06T10:44:00Z');
	expect(target.textContent).toContain('Custom content');
	expect(target.textContent).not.toContain('replaced');
	target.querySelector('button')!.click(); await tick();
	expect(target.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');
	await unmount(instance);
});

it('preserves Team chat messages and Thanks toggle', async () => {
	const target = document.createElement('div');
	const instance = mount(TeamChat, { target }); flushSync();
	expect(target.querySelectorAll('article.chat-message')).toHaveLength(8);
	expect(target.textContent).toContain('hey does the ciabi discord server have a permanent invite link?');
	const button = target.querySelector('button[aria-pressed]')!;
	expect(button.getAttribute('aria-pressed')).toBe('false');
	button.dispatchEvent(new MouseEvent('click', { bubbles: true })); await tick();
	expect(button.getAttribute('aria-pressed')).toBe('true');
	expect(button.textContent).toBe('Thanks · 1');
	expect(button.getAttribute('aria-label')).toBe("Remove appreciation from Sin's message");
	button.dispatchEvent(new MouseEvent('click', { bubbles: true })); await tick();
	expect(button.getAttribute('aria-pressed')).toBe('false');
	expect(target.querySelector('form.chat__composer')).not.toBeNull();
	await unmount(instance);
});
