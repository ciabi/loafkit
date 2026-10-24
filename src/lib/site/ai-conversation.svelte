<script lang="ts">
	import './examples.css';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Markdown from '../components/misc/Markdown.svelte';
	import Tags from '../components/misc/Tags.svelte';
	import { onMount, onDestroy, tick } from 'svelte';
	let { compact = false } = $props<{ compact?: boolean }>();
	let prompt = $state('');
	let tone = $state('concise');
	let includeCode = $state(true);
	let settings = $state(false);
	let messages = $state<{ role: string; text: string }[]>([]);
	let responding = $state(false);
	let replyStatus = $state('Choose a prompt to start a local conversation.');
	let reducedMotion = false;
	let responseTimer: ReturnType<typeof setInterval> | undefined;
	let responseText = '';
	let thread: HTMLDivElement;
	function clearTimer() {
		if (responseTimer) clearInterval(responseTimer);
		responseTimer = undefined;
	}
	function stopResponse() {
		clearTimer();
		responding = false;
		replyStatus = 'Reply stopped. You can send another message.';
	}
	function finishResponse() {
		clearTimer();
		if (responding) messages[messages.length - 1].text = responseText;
		responding = false;
		replyStatus = 'Sample reply complete.';
	}
	onMount(() => {
		const preference = matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => {
			reducedMotion = preference.matches;
			if (reducedMotion && responding) finishResponse();
		};
		update();
		preference.addEventListener('change', update);
		return () => preference.removeEventListener('change', update);
	});
	onDestroy(clearTimer);
	const suggestions = ['Plan a feature', 'Review this function', 'Explain semantic tokens'];
	function send(value = prompt) {
		if (!value.trim() || responding) return;
		const topic = value.toLowerCase();
		let response = topic.includes('review')
			? '**Review notes**\n\n1. Validate input before saving.\n2. Keep the error beside its field.\n3. Return a useful success state.\n\nTry an empty name and a duplicate name before shipping.'
			: topic.includes('token')
				? '**Semantic tokens** describe a role, such as surface or accent. Changing a flavor updates every component that uses that role.\n\nKeep text and its background paired when checking contrast.'
				: '**A small feature plan**\n\n- Start with one useful action: create a task.\n- Show it in the queue immediately.\n- Add a done state and an undo action.\n- Check keyboard and mobile interactions.';
		if (tone === 'detailed')
			response +=
				'\n\n**Before you finish**\n\nKeep state local while prototyping. Add persistence only when the actual workflow needs it, and show people where their changes are saved.';
		if (includeCode)
			response +=
				'\n\n```typescript\nconst task = { name: "Check mobile layout", done: false };\nconst completed = { ...task, done: true };\n```';
		messages = [...messages, { role: 'You', text: value.trim() }, { role: 'Assistant', text: '' }];
		prompt = '';
		responseText = response;
		responding = true;
		replyStatus = 'Typing a prewritten sample reply…';
		if (reducedMotion) {
			finishResponse();
			return;
		}
		clearTimer();
		let position = 0;
		responseTimer = setInterval(() => {
			const follow = thread && thread.scrollHeight - thread.scrollTop - thread.clientHeight < 48;
			position = Math.min(position + 10, response.length);
			messages[messages.length - 1].text = response.slice(0, position);
			if (follow)
				tick().then(() => {
					if (thread) thread.scrollTop = thread.scrollHeight;
				});
			if (position === response.length) finishResponse();
		}, 45);
	}
</script>

<section class="workflow conversation" aria-label="Local AI conversation demo">
	<div class="workflow__heading">
		<div>
			<h2>Room to think</h2>
			<p class="workflow__meta">Prewritten replies. No AI service or API connection.</p>
		</div>
		<div class="workflow__actions">
			<button aria-expanded={settings} onclick={() => (settings = !settings)}>Settings</button
			><button
				disabled={!messages.length}
				onclick={() => {
					stopResponse();
					messages = [];
					replyStatus = 'New local conversation.';
				}}>New chat</button
			>
		</div>
	</div>
	{#if settings}<div class="conversation__settings">
			<Selector
				id="conversation-tone"
				title="Reply style"
				ariaLabel="Reply style"
				selected={tone}
				options={[
					{ value: 'concise', text: 'Concise' },
					{ value: 'detailed', text: 'Detailed' }
				]}
				onSelect={(value) => (tone = value)}
			/><Toggle
				title="Include a code example"
				enabled={includeCode}
				onClick={() => {
					includeCode = !includeCode;
				}}
				full
			/>
		</div>{/if}
	<div
		class="conversation__thread"
		bind:this={thread}
		class:conversation__thread--compact={compact}
		class:conversation__thread--active={messages.length > 0}
		role="log"
		aria-live="off"
		aria-busy={responding}
		aria-label="Conversation"
	>
		{#if !messages.length}<div class="conversation__welcome">
				<h3>What are you working on?</h3>
				<p>Pick a prompt or write your own to explore the local reply demo.</p>
				<Tags tags={[{ name: 'Markdown' }, { name: 'Code' }, { name: 'Local demo' }]} />
			</div>{/if}
		{#each messages as message, index (index)}<article
				class="conversation__message"
				class:conversation__message--user={message.role === 'You'}
			>
				<strong>{message.role}</strong><Markdown source={message.text} />
			</article>{/each}
	</div>
	<div class="workflow__actions">
		{#each suggestions as suggestion (suggestion)}<button
				disabled={responding}
				onclick={() => send(suggestion)}>{suggestion}</button
			>{/each}
	</div>
	<form
		class="conversation__composer"
		onsubmit={(event) => {
			event.preventDefault();
			send();
		}}
	>
		<Input
			min_width="0"
			width="100%"
			id="conversation-prompt"
			ariaLabel="Message"
			placeholder="Ask about your next feature…"
			bind:value={prompt}
			maxLength={1000}
		/>{#if responding}<button type="button" onclick={stopResponse}>Stop reply</button>{:else}<button
				class="button--primary"
				disabled={!prompt.trim()}>Send</button
			>{/if}
	</form>
	<p class="workflow__status" role="status">{replyStatus}</p>
</section>

<style>
	.conversation__thread {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-height: 28rem;
		overflow: auto;
	}
	.conversation__thread--compact {
		max-height: 24rem;
		overflow: auto;
	}
	.conversation__thread--active {
		height: min(24rem, 45dvh);
		flex-shrink: 0;
	}
	.conversation__welcome {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		padding-block: 0.5rem;
	}
	.conversation__message {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
	}
	.conversation__message--user {
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-md);
		padding: 1rem;
		margin-left: 10%;
	}
	.conversation__composer {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.conversation__composer :global(.input-wrapper) {
		flex: 1;
		min-width: 0;
	}
	.conversation__settings {
		display: grid;
		gap: 0.75rem;
		padding-block: 0.75rem;
		border-block: 1px solid var(--loaf-border-color);
	}
</style>
