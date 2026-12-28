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
		gap: var(--loaf-gap-group);

		max-width: 70ch;
		padding-block: var(--loaf-spacing-sm);
	}
	.chat-message__avatar {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: var(--loaf-radius-sm);
		background: var(--loaf-accent-subtle);
		flex-shrink: 0;
		font-weight: var(--loaf-font-weight-bold);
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
		gap: var(--loaf-spacing-xs);
	}
	.chat-message__identity {
		display: flex;
		gap: var(--loaf-spacing-sm);
		align-items: baseline;
		flex-wrap: wrap;
	}
	.chat-message__timestamp {
		font-size: var(--loaf-font-size-sm);
		color: var(--loaf-text-muted);
	}

	/* :global so this also reaches Markdown-rendered and snippet paragraphs */
	.chat-message__body {
		margin-block: 0;
		line-height: var(--loaf-line-height-normal);
	}
</style>
