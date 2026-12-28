<script lang="ts">
	import '../examples/examples.css';
	import Input from '../../components/inputs-and-buttons/Input.svelte';
	import SubNav from '../../components/nav/SubNav.svelte';
	import ChatMessage from '../../components/misc/ChatMessage.svelte';
	import { tick } from 'svelte';
	let { compact = false }: { compact?: boolean } = $props();
	let log: HTMLDivElement;
	let channel = $state('lounge');
	import Link from '$components/misc/Link.svelte';
	let text = $state('');
	let messages = $state([
		{
			id: 1,
			channel: 'lounge',
			author: 'Sin',
			text: 'hey does the ciabi discord server have a permanent invite link?',
			liked: false
		},
		{
			id: 2,
			channel: 'lounge',
			author: 'wheat',
			text: 'yes, https://ciabi.dev/egghead',
			liked: false
		},
		{
			id: 3,
			channel: 'lounge',
			author: 'Sin',
			text: `this is messing with my brain
				<br><br>
				how can an admin not send any messages
				<br><br>
				and whats a ciabi`,
			liked: false
		},
		{
			id: 4,
			channel: 'lounge',
			author: 'wheat',
			text: "I've limited admin perms to everything except manage server and add bots so a new admin can't nuke the <br><br>you should be able to send stuff there so I'll fix it",
			liked: false
		},
		{
			id: 5,
			channel: 'lounge',
			author: 'Sin',
			text: 'ah',
			liked: false
		},
		{
			id: 6,
			channel: 'lounge',
			author: 'wheat',
			text: "and ciabi is our dev team that made sailor's lodge",
			liked: true
		},
		{
			id: 7,
			channel: 'lounge',
			author: 'Sin',
			text: 'I thought it was only you<br><br>also is there really a need for this many channels <br><br>I know its not my server but wasnt it supposed to just be a support server',
			liked: false
		},
		{
			id: 8,
			channel: 'lounge',
			author: 'wheat',
			text: "yes cause people from other projects are gonna be coming here too <br><br>it may be messy I just don't like having many separate servers for stuff",
			liked: false
		}
	]);
	let status = $state('');
</script>

<section class="workflow" aria-label="team chat demo">
	<div class="workflow__heading">
		<div>
			<h2>ciabi://community</h2>
			<Link href="https://ciabi.dev/egghead">egghead</Link> 👀 
		</div>
	</div>
	<div class="chat__layout" class:chat__layout--compact={compact}>
		<!-- SubNav owns channel links; this demo keeps navigation inside its workspace. -->
		<!-- Keyboard activation is handled by the child anchors and bubbles here. -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div
			class="chat__channels"
			onclick={(event) => {
				const link = (event.target as Element).closest('a');
				if (!link) return;
				event.preventDefault();
				channel = link.hash.slice(6);
			}}
		>
			<SubNav
				label="Chat channels"
				currentPath={`#chat-${channel}`}
				items={[
					{
						label: '/main',
						children: [{ label: '🔥〢lounge', href: '#chat-lounge' }]
					}
				]}
			/>
		</div>
		<div class="chat__channel">
			<header>
				<h3>#{channel}</h3>
				<p class="workflow__meta">general conversation</p>
			</header>
			<div bind:this={log} role="log" aria-label="channel messages" class="chat__messages">
				{#each messages
					.filter((message) => message.channel === channel)
					.slice(0) as message (message.id)}<ChatMessage
						author={message.author}
						text={message.text}
						timestamp={message.author === 'You' ? 'Just now' : message.id === 1 ? '10:42' : '10:44'}
					>
						{#snippet actions()}
							<button
								class="chat__reaction"
								aria-pressed={message.liked}
								aria-label={`${message.liked ? 'Remove appreciation from' : 'Appreciate'} ${message.author}'s message`}
								onclick={() => (message.liked = !message.liked)}
								>{message.liked ? 'Thanks · 1' : 'Thanks'}</button
							>
						{/snippet}
					</ChatMessage>{/each}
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
					void tick().then(() => {
						if (log) log.scrollTop = log.scrollHeight;
					});
					status = `Added a local message to #${channel}.`;
				}}
			>
				<Input
					minWidth="0"
					id="chat-message"
					aria-label="chat message"
					placeholder={`Message #${channel}…`}
					bind:value={text}
					maxLength={500}
				/><button class="loaf-primary" disabled={!text.trim()}>send</button>
			</form>
		</div>
	</div>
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
	.chat__channel {
		display: grid;
		gap: 1rem;
		min-width: 0;
	}
	.chat__layout {
		display: grid;
		grid-template-columns: 10rem minmax(0, 1fr);
		gap: 1.5rem;
	}

	.chat__channels {
		padding: 0.5rem;
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-md);
	}

	.chat__layout--compact .chat__channels {
		display: none;
	}

	.chat__layout--compact {
		display: flex;
	}
	.chat__reaction {
		font-size: 0.75rem;
		padding: 0.2rem 0.5rem;
		min-height: 0;
		background: transparent;
		box-shadow: none;
		margin-top: 0.375rem;
	}
	@media (max-width: 48rem){
		.chat__layout {
			grid-template-columns: 1fr;
			gap: 0.75rem;
		}
	}
</style>
