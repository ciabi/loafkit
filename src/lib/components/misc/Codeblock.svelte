<script lang="ts">
	import { highlightCode } from '../../state/shiki.js';

	let {
		code = '',
		language = 'plaintext',
		title = 'code'
	}: { code?: string; language?: string; title?: string } = $props();

	let copyText = $state('Copy code');
	let highlighted = $state('');

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(code);
			copyText = 'Copied!';
			setTimeout(() => (copyText = 'Copy code'), 2000);
		} catch (err) {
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

<div class="block-wrapper">
	<div class="header">
		<div class="code-title">{title}</div>
		<button
			class="copy-btn"
			type="button"
			aria-label={copyText}
			title={copyText}
			onclick={copyCode}
		>
			{#if copyText === 'Copied!'}
				<svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
					<path d="m5 12 4 4L19 6" />
				</svg>
			{:else}
				<svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
					<rect x="8" y="8" width="12" height="12" rx="2" />
					<path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
				</svg>
			{/if}
			<span class="copy-status" role="status">{copyText === 'Copied!' ? 'Code copied' : ''}</span>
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
		padding: var(--loaf-padding-xs);
		border-radius: var(--loaf-radius-md);
		display: flex;
		flex-direction: column;
	}

	.header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		padding: var(--loaf-padding-xs) var(--loaf-padding-md);
		font-size: 14px;
		color: var(--loaf-text);
		background: var(--loaf-surface-secondary);
	}

	.copy-btn {
		min-width: 2.75rem;
		min-height: 2.5rem;
		padding: 0.125rem;
		color: var(--loaf-text);
		background: var(--loaf-button-default);
		border: 1px solid var(--loaf-button-stroke);
		border-radius: var(--loaf-radius-xs);
		transition: background-color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 2;
	}

	.copy-btn svg {
		width: 1.5rem;
		height: 1.5rem;
		flex: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.copy-status {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	@media (pointer: coarse) {
		.copy-btn {
			min-height: 2.75rem;
		}
	}

	@media (hover: hover) {
		.copy-btn:hover {
			filter: brightness(1.25);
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
