<script lang="ts">
	import { createToast } from '../../state/toasts.js';
	import CopyIcon from '../icons/copy-01.svelte';
	import { highlightCode } from '../../state/shiki.js';

	let {
		code = '',
		language = 'plaintext',
		title = 'code',
		class: className = '',
		style
	}: { code?: string; language?: string; title?: string; class?: string; style?: string } = $props();

	let highlighted = $state('');

	async function copyCode() {
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(code);
			} else {
				// HTTP previews may lack Clipboard API access. Keep this in the click activation.
				const selection = window.getSelection();
				const ranges = selection
					? Array.from({ length: selection.rangeCount }, (_, index) => selection.getRangeAt(index))
					: [];
				const focused = document.activeElement;
				const textarea = document.createElement('textarea');
				textarea.value = code;
				textarea.readOnly = true;
				textarea.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
				document.body.append(textarea);
				try {
					textarea.select();
					textarea.setSelectionRange(0, textarea.value.length);
					if (!document.execCommand('copy')) throw new Error('Clipboard copy unavailable');
				} finally {
					textarea.remove();
					if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
					selection?.removeAllRanges();
					for (const range of ranges) selection?.addRange(range);
				}
			}
			createToast('code copied.', { type: 'success', duration: 2000, id: 'code-copy' });
		} catch (err) {
			createToast('could not copy the code. select it and copy it yourself.', { type: 'error', duration: Infinity, id: 'code-copy' });
			console.error('Failed to copy: ', err);
		}
	}

	async function highlight() {
		const source = code;
		const sourceLanguage = language;
		highlighted = '';
		if (!source) {
			highlighted = '';
			return;
		}
		const result = await highlightCode(source, sourceLanguage);
		if (source === code && sourceLanguage === language) highlighted = result;
	}

	// Delay highlighting to avoid interfering with page loading animations
	$effect(() => {
		highlight();
	});
</script>

<div class="block-wrapper {className}" {style}>
	<div class="header">
		<div class="code-title">{title}</div>
		<button
			class="copy-btn loaf-elevated"
			type="button"
			aria-label="Copy code"
			title="Copy code"
			onclick={copyCode}
		>
			<span class="copy-icon" aria-hidden="true">
				<CopyIcon width="1.25rem" height="1.25rem" aria-hidden="true" />
			</span>
			<span>copy</span>
		</button>
	</div>
	<div class="block-container">
		{#if highlighted}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- Shiki escapes source code and returns highlighted markup. -->
			{@html highlighted}
		{:else}
			<pre><code>{code}</code></pre>
		{/if}
	</div>
</div>

<style>
	.block-container {
		min-width: 0;
	}
	pre {
		overflow-x: auto;
		margin: 0;
		padding: 1.5rem;
		background: var(--loaf-code-bg);
		color: var(--loaf-text);
		border-radius: var(--loaf-radius-md);
	}
	pre code {
		background: transparent;

	}

	.block-wrapper {
		flex-shrink: 0;
		min-width: 0;
		max-width: 100%;
		position: relative;
		overflow: hidden;
		background: var(--loaf-surface-secondary);
		border: 1px solid var(--loaf-border-color);
		padding: var(--loaf-spacing-xs);
		border-radius: var(--loaf-radius-md);
		display: flex;
		flex-direction: column;
	}

	.header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		padding: var(--loaf-spacing-xs) var(--loaf-spacing-md);
		font-size: 14px;
		color: var(--loaf-text);
		background: var(--loaf-surface-secondary);
	}

	.copy-btn {
		min-width: 4.5rem;
		min-height: 2rem;
		padding: 0.125rem 0.5rem;
		font-size: 0.8rem;
		z-index: 2;
	}
	.copy-icon {
		display: grid;
		width: 1.25rem;
		height: 1.25rem;
	}
	.copy-icon :global(svg) {
		grid-area: 1 / 1;
		transition:
			opacity 160ms ease,
			transform 160ms ease;
	}

	@media (prefers-reduced-motion: reduce) {
		.copy-icon :global(svg) {
			transition: none;
		}
	}


	@media (pointer: coarse) {
		.copy-btn {
			min-height: 2.75rem;
		}
	}

	.code-title {
		flex: 1;
		color: var(--loaf-text);
	}

	/* Override Shiki's background to match component */
	:global(.shiki) {
		background: var(--loaf-code-bg) !important;
		margin: 0;
		padding: 1.5rem;
		color-scheme: dark;
		font-size: 0.9rem;
		line-height: inherit;
		overflow-x: auto;
		border-radius: var(--loaf-radius-md);
	}

	:global(.shiki code) {
		background: transparent !important;
		padding: 0;

		border-radius: 0;
		font-family: inherit;
		font-size: inherit;
	}

	:global(.shiki code *) {
		font-family: inherit;
	}
</style>
