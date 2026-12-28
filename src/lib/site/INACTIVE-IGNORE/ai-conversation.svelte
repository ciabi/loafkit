<script lang="ts">
	import '../examples/examples.css';
	import SmallDialog from '../../components/dialog/SmallDialog.svelte';
	const id = $props.id();
	import Input from '../../components/inputs-and-buttons/Input.svelte';
	import Selector from '../../components/inputs-and-buttons/Selector.svelte';
	import Toggle from '../../components/inputs-and-buttons/Toggle.svelte';
	import Markdown from '../../components/misc/Markdown.svelte';
	import { onMount, onDestroy, tick } from 'svelte';

	let { compact = false }: { compact?: boolean } = $props();
	let prompt = $state('');
	let tone = $state('concise');
	let includeCode = $state(true);
	let settings = $state(false);
	let messages = $state<{ role: string; text: string }[]>([]);
	let responding = $state(false);
	let replyStatus = $state('choose a prompt or write a message.');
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
		replyStatus = 'reply stopped. you can send another message.';
	}

	function finishResponse() {
		clearTimer();
		if (responding) messages[messages.length - 1].text = responseText;
		responding = false;
		replyStatus = 'sample reply complete.';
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

	const suggestions = ['plan a feature', 'review this function', 'explain semantic tokens'];

	function send(value = prompt) {
		if (!value.trim() || responding) return;
		const topic = value.toLowerCase();
		let response = topic.includes('review')
			? '**review notes**\n\n1. validate input before saving.\n2. keep the error beside its field.\n3. return a useful success state.\n\ntry an empty name and a duplicate name before shipping.'
			: topic.includes('token')
				? '**semantic tokens** describe a role, such as surface or accent. changing a flavor updates every component that uses that role.\n\nkeep text and its background paired when checking contrast.'
				: '**a small feature plan**\n\n- start with one useful action: create a task.\n- show it in the queue immediately.\n- add a done state and an undo action.\n- check keyboard and mobile interactions.';

		if (tone === 'detailed')
			response +=
				'\n\n**before you finish**\n\nkeep state local while prototyping. add persistence only when the actual workflow needs it, and show people where their changes are saved.';

		if (includeCode)
			response +=
				'\n\n```typescript\nconst task = { name: "check mobile layout", done: false };\nconst completed = { ...task, done: true };\n```';

		messages = [
			...messages,
			{ role: 'you', text: value.trim().toLowerCase() },
			{ role: 'assistant', text: '' }
		];
		prompt = '';
		void tick().then(() => {
			if (thread) thread.scrollTop = thread.scrollHeight;
		});

		responseText = response;
		responding = true;

		if (reducedMotion) {
			finishResponse();
			return;
		}

		clearTimer();
		let position = 0;
		responseTimer = setInterval(() => {
			const follow = thread && thread.scrollHeight - thread.scrollTop - thread.clientHeight < 48;
			position = Math.min(position + 4, response.length);
			messages[messages.length - 1].text = response.slice(0, position);
			if (follow)
				tick().then(() => {
					if (thread) thread.scrollTop = thread.scrollHeight;
				});
			if (position === response.length) finishResponse();
		}, 60);
	}
</script>

<section class="workflow conversation" aria-label="local ai conversation demo">
	<div class="workflow__heading">
		<div class="workflow__actions">
			<button aria-haspopup="dialog" onclick={() => (settings = true)}>settings</button><button
				disabled={!messages.length}
				onclick={() => {
					stopResponse();
					messages = [];
					replyStatus = 'new conversation.';
				}}>new chat</button
			>
		</div>
	</div>
	{#if settings}<SmallDialog
			id={`${id}-settings`}
			title="conversation settings"
			onClose={() => (settings = false)}
			buttons={[{ label: 'done', main: true }]}
			><div class="conversation__settings">
				<Selector
					id={`${id}-tone`}
					label="reply style"
					aria-label="reply style"
					selected={tone}
					options={[
						{ value: 'concise', label: 'concise' },
						{ value: 'detailed', label: 'detailed' }
					]}
					onValueChange={(value) => (tone = value)}
				/><Toggle
					label="include a code example"
					checked={includeCode}
					onclick={() => {
						includeCode = !includeCode;
					}}
					fullWidth
				/>
			</div></SmallDialog
		>{/if}
	<p role="status" class="loaf-subtext">{replyStatus}</p>
	<div
		class="conversation__thread"
		bind:this={thread}
		class:conversation__thread--compact={compact}
		class:conversation__thread--active={messages.length > 0}
		role="log"
		aria-live="off"
		aria-busy={responding}
		aria-label="conversation"
	>
		{#if !messages.length}<div class="conversation__welcome">
				<h2>where should we begin?</h2>
			</div>{/if}
		{#each messages as message, index (index)}<article
				class="conversation__message"
				class:conversation__message--user={message.role === 'you'}
			>
				<strong>{message.role}</strong><Markdown source={message.text}  />
			</article>{/each}
	</div>
	{#if !messages.length}<div class="workflow__actions conversation__suggestions">
			{#each suggestions.slice(0, compact ? 2 : suggestions.length) as suggestion (suggestion)}<button
					disabled={responding}
					onclick={() => send(suggestion)}>{suggestion}</button
				>{/each}
		</div>{/if}
	<form
		class="conversation__composer"
		onsubmit={(event) => {
			event.preventDefault();
			send();
		}}
	>
		<Input
			minWidth="0"
			width="100%"
			id="conversation-prompt"
			aria-label="message"
			placeholder="ask about your next feature…"
			bind:value={prompt}
			maxLength={1000}
		/>{#if responding}<button type="button" onclick={stopResponse}>cancel</button>{:else}<button
				class="loaf-primary"
				disabled={!prompt.trim()}>send</button
			>{/if}
	</form>
</section>

<style>
	.conversation {
		width: 100%;
		height: min(44rem, calc(100dvh - 3rem));
		min-height: 28rem;
		max-width: 52rem;
		margin-inline: auto;
	}
	.conversation:has(.conversation__thread--compact) {
		height: 24rem;
		min-height: 0;
	}
	.conversation__suggestions button {
		font-size: 0.85rem;
	}
	.conversation__thread {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		flex: 1;
		min-height: 0;
		overflow: auto;
	}
	.conversation__thread--compact {
		max-height: 20rem;
		overflow: auto;
	}
	.conversation__thread--active {
		min-height: 0;
	}
	.conversation__welcome {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		padding-block: 1.5rem;
		align-items: center;
		text-align: center;
		margin-block: auto;
	}
	.conversation__message {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		max-width: 70ch;
		padding: 0.5rem;
	}
	.conversation__message--user {
		border-radius: var(--loaf-radius-md);
				padding: 0.5rem;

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
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
		padding-block: 0.75rem;
		border-block: 1px solid var(--loaf-border-color);
	}
</style>
