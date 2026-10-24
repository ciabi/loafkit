<script lang="ts">
	import './examples.css';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Tags from '../components/misc/Tags.svelte';
	let channel = $state('design');
	let text = $state('');
	let messages = $state([
		{
			id: 1,
			channel: 'design',
			author: 'Mina',
			text: 'The empty state is ready for a look. Can someone check it at phone width?',
			liked: false
		},
		{
			id: 2,
			channel: 'design',
			author: 'Jules',
			text: 'On it. I’ll check focus order too.',
			liked: true
		},
		{
			id: 3,
			channel: 'general',
			author: 'Sam',
			text: 'Small wins thread: what did you finish today?',
			liked: false
		}
	]);
	let status = $state('Local messages only. No one else receives these.');
</script>

<section class="workflow" aria-label="Team chat demo">
	<div class="workflow__heading">
		<h2>Keep the team in the loop</h2>
		<Tags tags={[{ name: 'Demo workspace' }]} />
	</div>
	<Switcher ariaLabel="Chat channel"
		>{#each ['design', 'general'] as item (item)}<button
				aria-pressed={channel === item}
				class:active={channel === item}
				onclick={() => (channel = item)}>#{item}</button
			>{/each}</Switcher
	>
	<div role="log" aria-label="Channel messages" class="chat__messages">
		{#each messages.filter((message) => message.channel === channel) as message (message.id)}<article
				class="workflow__item"
			>
				<div class="workflow__row">
					<strong>{message.author}</strong><span class="workflow__meta"
						>{message.author === 'You' ? 'Just now · local' : 'Sample message'}</span
					>
				</div>
				<p>{message.text}</p>
				<button
					aria-pressed={message.liked}
					aria-label={`${message.liked ? 'Remove appreciation from' : 'Appreciate'} ${message.author}'s message`}
					onclick={() => (message.liked = !message.liked)}
					>{message.liked ? 'Appreciated · 1' : 'Appreciate'}</button
				>
			</article>{/each}
	</div>
	<form
		class="chat__composer"
		onsubmit={(event) => {
			event.preventDefault();
			if (!text.trim()) return;
			messages = [
				...messages,
				{
					id: Math.max(...messages.map((message) => message.id)) + 1,
					channel,
					author: 'You',
					text: text.trim(),
					liked: false
				}
			];
			text = '';
			status = `Added a local message to #${channel}.`;
		}}
	>
		<Input
			min_width="0"
			id="chat-message"
			ariaLabel="Chat message"
			placeholder={`Message #${channel}…`}
			bind:value={text}
			maxLength={500}
		/><button class="button--primary" disabled={!text.trim()}>Send locally</button>
	</form>
	<p class="workflow__status" role="status">{status}</p>
</section>

<style>
	.chat__composer {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.chat__composer :global(.input-wrapper) {
		flex: 1;
		min-width: 0;
	}
	.chat__composer button {
		flex-shrink: 0;
	}
	.chat__messages {
		max-height: 24rem;
		overflow: auto;
	}
	.chat__messages article {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}
	.chat__messages article > div {
		width: 100%;
	}
</style>
