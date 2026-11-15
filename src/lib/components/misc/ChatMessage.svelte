<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import Markdown from './Markdown.svelte';
	interface Props extends HTMLAttributes<HTMLElement> {
		author: string;
		avatarSrc?: string;
		timestamp?: string;
		datetime?: string;
		text?: string;
		children?: Snippet;
		actions?: Snippet;
	}
	let {
		author,
		avatarSrc,
		timestamp,
		datetime,
		text = '',
		children,
		actions,
		class: className = '',
		...rest
	}: Props = $props();
</script>

<article {...rest} class="chat-message {className}">
	<span class="chat-message__avatar" aria-hidden="true">
		{#if avatarSrc}<img src={avatarSrc} alt="" />{:else}{author.slice(0, 1)}{/if}
	</span>
	<div class="chat-message__body">
		<div class="chat-message__identity">
			<strong>{author}</strong>
			{#if timestamp}
				{#if datetime}<time class="chat-message__timestamp" {datetime}>{timestamp}</time>
				{:else}<span class="chat-message__timestamp">{timestamp}</span>{/if}
			{/if}
		</div>
		{#if children}{@render children()}{:else}<Markdown source={text} />{/if}
		{@render actions?.()}
	</div>
</article>

<style>
	.chat-message {
		display: flex;
		gap: 0.75rem;
		padding-block: 0.75rem;
		max-width: 70ch;
	}
	.chat-message__avatar {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: var(--loaf-radius-sm);
		background: color-mix(in srgb, var(--loaf-accent) 15%, var(--loaf-surface));
		flex-shrink: 0;
		font-weight: 700;
		overflow: hidden;
	}
	.chat-message__avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.chat-message__body {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
	}
	.chat-message__identity {
		display: flex;
		gap: 0.625rem;
		align-items: baseline;
		flex-wrap: wrap;
	}
	.chat-message__timestamp {
		font-size: 0.85rem;
	}
</style>
