<script lang="ts">
	import { onDestroy } from 'svelte';
	import { scale } from 'svelte/transition';
	import { createToast } from '../../state/toasts.js';
	import CopyIcon from '../icons/copy-01.svelte';
	import { highlightCode } from '../../state/shiki.js';
	import CheckmarkIcon from '../icons/checkmark-circle-02.svelte';
	let {
		code = '',
		language = 'plaintext',
		title = 'code',
		class: className = '',
		style
	}: {
		code?: string;
		language?: string;
		title?: string;
		class?: string;
		style?: string;
	} = $props();

	let highlighted = $state('');
	let copySuccess = $state(false);
	let copyFeedbackTimer: ReturnType<typeof setTimeout> | undefined;

	onDestroy(() => clearTimeout(copyFeedbackTimer));

	function showCopyFeedback() {
		clearTimeout(copyFeedbackTimer);
		copySuccess = true;
		copyFeedbackTimer = setTimeout(() => (copySuccess = false), 1500);
	}

	async function copyCode() {
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(code);
			} else {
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
			showCopyFeedback();
		} catch (err) {
			copySuccess = false;
			createToast('could not copy the code. select it and copy it yourself.', {
				type: 'error',
				duration: Infinity,
				id: 'code-copy'
			});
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
			aria-label={copySuccess ? 'Copied' : 'Copy code'}
			title="Copy code"
			onclick={copyCode}
		>
			<span class="copy-icon" aria-hidden="true">
				{#if copySuccess}
									<span class="icon-slot" transition:scale={{ duration: 300, start: 0 }}>

					<CheckmarkIcon   width="1.25rem" height="1.25rem" aria-hidden="true" color="var(--loaf-success);" />					</span>

				{:else}
					<span class="icon-slot" transition:scale={{ duration: 300, start: 0 }}>
						<CopyIcon width="1.25rem" height="1.25rem" aria-hidden="true" />
					</span>
				{/if}
			</span>
			<span>{copySuccess ? 'done' : 'copy'}</span>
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
		padding: var(--loaf-spacing-xl);
		background: var(--loaf-code-bg);
		color: var(--loaf-text);
		border-radius: var(--loaf-container-radius);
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
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		padding: var(--loaf-spacing-xs);
		border-radius: var(--loaf-container-radius);
		display: flex;
		flex-direction: column;
	}

	.header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		padding: var(--loaf-spacing-xs) var(--loaf-spacing-md);
		font-size: var(--loaf-font-size-sm);
		color: var(--loaf-text);
		background: var(--loaf-surface-secondary);
	}

	.copy-btn {
		min-width: 4.75rem;
		min-height: var(--loaf-control-height-sm);
		padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-sm);
		font-size: var(--loaf-font-size-xs);
		z-index: var(--loaf-z-raised);
	}

	.copy-icon {
		display: grid;
		place-items: center;
		width: var(--loaf-icon-size-md);
		height: var(--loaf-icon-size-md);
	}

	.icon-slot {
		grid-area: 1 / 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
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
	.block-container :global(.shiki) {
		background: var(--loaf-code-bg) !important;
		margin: 0;
		padding: var(--loaf-spacing-xl);
		color-scheme: dark;
		font-size: var(--loaf-code-font-size);
		line-height: inherit;
		overflow-x: auto;
		border-radius: var(--loaf-container-radius);
	}

	.block-container :global(.shiki code) {
		background: transparent !important;
		padding: 0;
		border-radius: 0;
		font-family: inherit;
		font-size: inherit;
	}

	.block-container :global(.shiki code *) {
		font-family: inherit;
	}
</style>
