<script>
	import { onMount } from 'svelte';
	import { marked } from 'marked';
	import Codeblock from './Codeblock.svelte';

	let { source } = $props();
	let sanitize = $state();

	const tokens = $derived(marked.lexer(source || ''));
	onMount(async () => {
		const { default: DOMPurify } = await import('isomorphic-dompurify');
		sanitize = (html) => DOMPurify.sanitize(html);
	});
</script>

<div class="markdown loaf-paragraph-text">
	{#each tokens as token, index (`${token.type}-${index}`)}
		{#if token.type === 'code'}
			<Codeblock
				code={token.text}
				language={token.lang || 'plaintext'}
				title={token.lang || 'code'}
			/>
		{:else if sanitize}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- DOMPurify sanitizes Marked output before rendering. -->
			{@html sanitize(marked.parser([token]))}
		{:else}
			{token.raw}
		{/if}
	{/each}
</div>

<style>
	.markdown {
		flex-direction: column;
		display: flex;
		max-width: 100%;
		gap: var(--loaf-gap-stack);
	}

	.markdown > :global(*) {
		margin-block: 0;
	}
</style>
