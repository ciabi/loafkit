<script lang="ts">
	import { onDestroy } from 'svelte';
	import Input from '$lib/components/inputs-and-buttons/Input.svelte';
	import Switcher from '$lib/components/inputs-and-buttons/Switcher.svelte';
	import Callout from '$lib/components/misc/callout.svelte';
	import LinkIcon from '@iconify-svelte/hugeicons/link-01';
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import ClipboardIcon from '@iconify-svelte/hugeicons/clipboard-check';
	import ServicesIcon from '@iconify-svelte/hugeicons/grid';
	import QueueIcon from '@iconify-svelte/hugeicons/loading-03';
	import CancelIcon from '@iconify-svelte/hugeicons/cancel-01';
	import Popover from './popover.svelte';
	import {
		buildRequest,
		describeRequest,
		parseLink,
		SERVICES,
		type DownloadRequest,
		type Mode,
		type Settings
	} from './model';

	let { settings }: { settings: Settings } = $props();

	let url = $state('');
	let mode = $state<Mode>('audio');
	let error = $state('');
	let status = $state<'idle' | 'ready'>('idle');
	let request = $state<DownloadRequest | null>(null);
	let servicesOpen = $state(false);
	let queueOpen = $state(false);
	let copied = $state(false);
	let copyError = $state('');

	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	onDestroy(() => {
		if (copyTimer) clearTimeout(copyTimer);
	});

	const meta = $derived(request ? describeRequest(request) : []);

	function reset() {
		status = 'idle';
		request = null;
	}

	function onInput() {
		error = '';
		copyError = '';
		if (status === 'ready') reset();
	}

	function choose(next: Mode) {
		mode = next;
		if (status === 'ready') reset();
	}

	function submit() {
		const parsed = parseLink(url);
		if (!parsed.ok) {
			error = parsed.message;
			reset();
			return;
		}
		error = '';
		copyError = '';
		request = buildRequest(parsed, mode, settings);
		status = 'ready';
	}

	function clear() {
		url = '';
		error = '';
		copyError = '';
		reset();
	}

	async function paste() {
		try {
			const text = await navigator.clipboard.readText();
			if (text) {
				url = text;
				error = '';
				copyError = '';
				reset();
			}
		} catch {
			error = 'paste isn’t available here. type the link instead.';
		}
	}

	async function copyRequest() {
		if (!request) return;
		try {
			await navigator.clipboard.writeText(JSON.stringify(request, null, 2));
			copied = true;
			copyError = '';
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 2000);
		} catch {
			copied = false;
			copyError = 'copying isn’t available here. select the request text and copy it manually.';
		}
	}
</script>

<div class="save">
	<div class="save__top">
		<Popover
			open={servicesOpen}
			onopenchange={(next) => {
				servicesOpen = next;
				if (next) queueOpen = false;
			}}
			label="supported services"
		>
			{#snippet trigger()}
				<ServicesIcon />
				<span>supported services</span>
			{/snippet}
			{#snippet children()}
				<p class="panel__title">supported services</p>
				<p class="panel__list">{SERVICES.map((entry) => entry.label).join(', ')}</p>
				<p class="panel__note">
					support for a service does not imply affiliation, endorsement, or any form of support other than
					technical compatibility.
				</p>
			{/snippet}
		</Popover>

		<Popover
			open={queueOpen}
			onopenchange={(next) => {
				queueOpen = next;
				if (next) servicesOpen = false;
			}}
			label="processing queue"
			align="end"
		>
			{#snippet trigger()}
				<QueueIcon />
				<span class="sr-only">processing queue</span>
			{/snippet}
			{#snippet children()}
				<p class="panel__title">processing queue</p>
				<p class="panel__empty">nothing is queued. this example doesn’t start downloads, so there’s nothing to wait for.</p>
			{/snippet}
		</Popover>
	</div>

	<div class="save__main">
		<div class="save__mark" aria-hidden="true">
			<DownloadIcon />
		</div>

		<div class="save__form">
			<Input
				bind:value={url}
				placeholder="paste the link here"
				Icon={LinkIcon}
				aria-label="link input area"
				aria-invalid={error ? 'true' : undefined}
				onValueInput={onInput}
			/>

			<div class="save__row">
				<div class="save__modes">
					<Switcher>
						{#snippet children()}
							<button
								type="button"
								class:loaf-active={mode === 'auto'}
								onclick={() => choose('auto')}
							>
								auto
							</button>
							<button
								type="button"
								class:loaf-active={mode === 'audio'}
								onclick={() => choose('audio')}
							>
								audio
							</button>
							<button
								type="button"
								class:loaf-active={mode === 'mute'}
								onclick={() => choose('mute')}
							>
								mute
							</button>
						{/snippet}
					</Switcher>
				</div>

				<button type="button" class="btn" onclick={paste}>paste</button>
				{#if url}
					<button type="button" class="btn btn--quiet" onclick={clear} aria-label="clear input">
						<CancelIcon />
					</button>
				{/if}
				<button type="button" class="btn btn--primary save__submit" onclick={submit} aria-label="download">
					download
					<DownloadIcon />
				</button>
			</div>

			{#if error}
				<p class="save__error" role="alert">{error}</p>
			{:else if status !== 'ready'}
				<p class="save__note">checked locally. nothing is uploaded.</p>
			{/if}
		</div>

		{#if status === 'ready' && request}
			<section class="result" aria-labelledby="result-title" aria-live="polite">
				<header class="result__head">
					<h2 id="result-title">link checked</h2>
					<span class="result__hint">nothing is sent</span>
				</header>

				<dl class="result__meta">
					{#each meta as [key, value] (key)}
						<div class="result__item">
							<dt>{key}</dt>
							<dd>{value}</dd>
						</div>
					{/each}
				</dl>

				<p class="result__url" title={request.url}>{request.url}</p>

				<pre class="result__code">{JSON.stringify(request, null, 2)}</pre>

				<Callout variant="warning" title="no downloader is connected">
					<p>
						this example stops at validation. the link was checked locally, but there is no download behind
						it, so there is no file to save and nothing was uploaded.
					</p>
				</Callout>

				<div class="result__actions">
					<button type="button" class="btn btn--primary" onclick={copyRequest}>
						<ClipboardIcon />
						{copied ? 'copied' : 'copy request'}
					</button>
					<button type="button" class="btn" onclick={clear}>edit link</button>
				</div>

				{#if copyError}
					<p class="result__note" role="alert">{copyError}</p>
				{:else if copied}
					<p class="result__note" role="status">request copied to the clipboard.</p>
				{/if}
			</section>
		{/if}
	</div>

	<p class="save__foot">links are checked in your browser. nothing is uploaded, processed, or downloaded.</p>
</div>

<style>
	.save {
		display: flex;
		flex-direction: column;
		min-height: 100%;
	}

	.save__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		width: min(40rem, 100%);
		margin: 0 auto;
		padding: 1.25rem 1.5rem 0;
	}

	:global(.save__top .popover__trigger) {
		padding: 0.5rem 0.75rem;
		height: 2.25rem;
		font-size: 0.8125rem;
		border-radius: var(--loaf-radius-md);
	}

	:global(.save__top .popover[data-align='end'] .popover__trigger) {
		width: 2.25rem;
		padding: 0;
		justify-content: center;
		border-radius: var(--loaf-radius-pill);
	}

	:global(.save__top .popover[data-align='end'] :global(svg)) {
		width: 1rem;
		height: 1rem;
	}

	.save__main {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: center;
		gap: 1.75rem;
		padding: 1rem 1.5rem 2rem;
	}

	.save__form,
	.result {
		width: min(40rem, 100%);
		margin-inline: auto;
	}

	.save__mark {
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		margin: 0 auto;
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
	}

	.save__mark :global(svg) {
		width: 1.5rem;
		height: 1.5rem;
	}

	.save__row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}

	.save__modes {
		flex: 1 1 auto;
		min-width: 0;
	}

	.save__modes :global(.switcher) {
		border-radius: var(--loaf-radius-lg);
	}

	.btn {
		display: inline-flex;
		flex: 0 0 auto;
		align-items: center;
		gap: 0.375rem;
		height: 2.25rem;
		padding: 0 0.75rem;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface-secondary);
		color: var(--loaf-text);
		font: inherit;
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1;
		cursor: pointer;
		transition: background-color 120ms ease, border-color 120ms ease;
	}

	.btn:hover {
		background: var(--loaf-elevated);
	}

	.btn:focus-visible {
		outline: 2px solid var(--loaf-focus-ring);
		outline-offset: 2px;
	}

	.btn--quiet {
		width: 2.25rem;
		padding: 0;
		justify-content: center;
	}

	.btn--quiet :global(svg) {
		width: 1rem;
		height: 1rem;
	}

	.btn--primary {
		background: var(--loaf-text);
		border-color: var(--loaf-text);
		color: var(--loaf-surface);
	}

	.btn--primary:hover {
		background: var(--loaf-nav-highlight);
		border-color: var(--loaf-nav-highlight);
	}

	.save__submit {
		min-width: 7.5rem;
		justify-content: center;
	}

	.save__submit :global(svg) {
		width: 1rem;
		height: 1rem;
	}

	.save__error {
		margin: 0.5rem 0 0;
		color: var(--loaf-error);
		font-size: 0.8125rem;
		line-height: 1.4;
	}

	.save__note,
	.result__hint {
		margin: 0.5rem 0 0;
		color: var(--loaf-text-muted);
		font-size: 0.8125rem;
		line-height: 1.4;
	}

	.result {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
		padding: 1rem;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface-secondary);
	}

	.result__head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.result__head h2 {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
	}

	.result__meta {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
		gap: 0.5rem 1rem;
		margin: 0;
	}

	.result__item {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.result__item dt {
		color: var(--loaf-text-muted);
		font-size: 0.6875rem;
		font-weight: 500;
		text-transform: lowercase;
	}

	.result__item dd {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.result__url {
		margin: 0;
		font-size: 0.8125rem;
		overflow-wrap: anywhere;
	}

	.result__code {
		margin: 0;
		padding: 0.75rem;
		overflow: auto;
		border-radius: var(--loaf-radius-sm);
		background: var(--loaf-surface);
		font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.result__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.result__note {
		margin: 0;
		color: var(--loaf-text-muted);
		font-size: 0.8125rem;
		line-height: 1.4;
	}

	.save__foot {
		margin: 0;
		padding: 0 1.5rem 1.5rem;
		color: var(--loaf-text-muted);
		font-size: 0.75rem;
		line-height: 1.5;
		text-align: center;
	}

	.panel__title {
		margin: 0 0 0.5rem;
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.panel__list {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	.panel__note,
	.panel__empty {
		margin: 0.75rem 0 0;
		color: var(--loaf-text-muted);
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 600px) {
		.save__top {
			padding: 1rem 1rem 0;
		}

		.save__main {
			gap: 1.25rem;
			padding: 0.5rem 1rem 1.5rem;
		}

		.save__row {
			flex-wrap: wrap;
		}

		.save__modes {
			flex: 1 1 100%;
		}

		.save__submit {
			margin-left: auto;
		}

		.result {
			padding: 0.875rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.btn {
			transition: none;
		}
	}
</style>