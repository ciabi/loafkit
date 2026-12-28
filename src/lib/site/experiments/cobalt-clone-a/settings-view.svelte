<script lang="ts">
	import { onDestroy } from 'svelte';
	import Toggle from '$lib/components/inputs-and-buttons/Toggle.svelte';
	import Selector from '$lib/components/inputs-and-buttons/Selector.svelte';
	import Switcher from '$lib/components/inputs-and-buttons/Switcher.svelte';
	import CopyIcon from '@iconify-svelte/hugeicons/copy-01';
	import type { Container, Quality, Settings } from './model';

	let { settings, onChange }: { settings: Settings; onChange: (patch: Partial<Settings>) => void } = $props();

	const qualities: Array<{ value: string; label: string }> = [
		{ value: '1080p', label: '1080p' },
		{ value: '720p', label: '720p' },
		{ value: '480p', label: '480p' },
		{ value: '360p', label: '360p' }
	];

	const containers = ['auto', 'mp4', 'webm', 'mkv'];

	let copiedId = $state('');
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	onDestroy(() => {
		if (resetTimer) clearTimeout(resetTimer);
	});

	async function copySection(id: string) {
		try {
			await navigator.clipboard.writeText(`${window.location.pathname}#${id}`);
			copiedId = id;
			if (resetTimer) clearTimeout(resetTimer);
			resetTimer = setTimeout(() => {
				if (copiedId === id) copiedId = '';
			}, 2000);
		} catch {
			copiedId = '';
		}
	}

	function resetDefaults() {
		onChange({
			quality: '1080p',
			container: 'auto',
			keepMetadata: true,
			allowH265: false,
			convertGif: false,
			localProcessing: true
		});
	}
</script>

<div class="settings">
	<header class="settings__head">
		<h1>settings</h1>
		<p>these preferences change the request preview in the save tab. nothing is processed or downloaded here.</p>
	</header>

	<section class="section" id="output">
		<header class="section__head">
			<div>
				<h2>output</h2>
				<p>what the file should look like when a downloader is ready to make it.</p>
			</div>
			<button type="button" class="copy" onclick={() => copySection('output')}>
				<CopyIcon />
				{copiedId === 'output' ? 'copied' : 'copy link'}
			</button>
		</header>

		<div class="section__body">
			<div class="field">
				<Selector
					options={qualities}
					label="preferred quality"
					selected={settings.quality}
					onValueChange={(value) => onChange({ quality: value as Quality })}
				/>
				<p class="hint">if preferred quality isn’t available, the next best is picked instead.</p>
			</div>

			<div class="field">
				<span class="label" id="container-label">youtube file container</span>
				<Switcher aria-label="youtube file container">
					{#snippet children()}
						{#each containers as value (value)}
							<button
								type="button"
								class:loaf-active={settings.container === value}
								onclick={() => onChange({ container: value as Container })}
							>
								{value}
							</button>
						{/each}
					{/snippet}
				</Switcher>
				<p class="hint">
					when “auto” is selected, the best container is picked depending on the selected codec: mp4 for h264,
					webm for vp9/av1.
				</p>
			</div>
		</div>
	</section>

	<section class="section" id="audio">
		<header class="section__head">
			<div>
				<h2>audio</h2>
				<p>conversion and metadata choices for sound-first requests.</p>
			</div>
			<button type="button" class="copy" onclick={() => copySection('audio')}>
				<CopyIcon />
				{copiedId === 'audio' ? 'copied' : 'copy link'}
			</button>
		</header>

		<div class="section__body">
			<Toggle
				checked={settings.keepMetadata}
				label="keep metadata"
				onclick={() => onChange({ keepMetadata: !settings.keepMetadata })}
			/>
			<p class="hint">strip metadata from the output if you don’t need it.</p>

			<Toggle
				checked={settings.allowH265}
				label="allow h265 for videos"
				onclick={() => onChange({ allowH265: !settings.allowH265 })}
			/>
			<p class="hint">allows downloads from platforms like tiktok in higher quality at the cost of compatibility.</p>

			<Toggle
				checked={settings.convertGif}
				label="convert looping videos to gif"
				onclick={() => onChange({ convertGif: !settings.convertGif })}
			/>
			<p class="hint">gif conversion is inefficient, converted files may be obnoxiously big and low quality.</p>
		</div>
	</section>

	<section class="section" id="processing">
		<header class="section__head">
			<div>
				<h2>processing</h2>
				<p>where the work would happen, if there were a downloader behind this example.</p>
			</div>
			<button type="button" class="copy" onclick={() => copySection('processing')}>
				<CopyIcon />
				{copiedId === 'processing' ? 'copied' : 'copy link'}
			</button>
		</header>

		<div class="section__body">
			<Toggle
				checked={settings.localProcessing}
				label="process on this device"
				onclick={() => onChange({ localProcessing: !settings.localProcessing })}
			/>
			<p class="hint">
				local processing means the work happens in the browser. this example doesn’t process anything, so this
				setting only changes the request preview.
			</p>
		</div>
	</section>

	<div class="settings__foot">
		<button type="button" class="btn" onclick={resetDefaults}>reset defaults</button>
		<p class="hint">changes apply to the request preview only.</p>
	</div>
</div>

<style>
	.settings {
		width: min(44rem, 100%);
		margin: 0 auto;
		padding: 2rem 1.5rem 3rem;
	}

	.settings__head h1 {
		margin: 0 0 0.375rem;
		font-size: 1.5rem;
		font-weight: 600;
	}

	.settings__head p {
		margin: 0;
		color: var(--loaf-text-muted);
		font-size: 0.875rem;
		line-height: 1.5;
	}

	.section {
		margin-top: 1.5rem;
		border-top: 1px solid var(--loaf-border-color);
		padding-top: 1.25rem;
	}

	.section__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}

	.section__head h2 {
		margin: 0 0 0.25rem;
		font-size: 1rem;
		font-weight: 600;
	}

	.section__head p {
		margin: 0;
		color: var(--loaf-text-muted);
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	.copy {
		display: inline-flex;
		flex: 0 0 auto;
		align-items: center;
		gap: 0.25rem;
		padding: 0.25rem 0.5rem;
		border: 1px solid transparent;
		border-radius: var(--loaf-radius-sm);
		background: transparent;
		color: var(--loaf-text-muted);
		font: inherit;
		font-size: 0.75rem;
		cursor: pointer;
	}

	.copy:hover {
		border-color: var(--loaf-border-color);
		background: var(--loaf-surface-secondary);
		color: var(--loaf-text);
	}

	.copy:focus-visible {
		outline: 2px solid var(--loaf-focus-ring);
		outline-offset: 2px;
	}

	.copy :global(svg) {
		width: 0.875rem;
		height: 0.875rem;
	}

	.section__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 1rem;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.label {
		font-size: 0.8125rem;
		font-weight: 500;
	}

	.hint {
		margin: 0;
		color: var(--loaf-text-muted);
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.settings__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-top: 1.5rem;
		padding-top: 1.25rem;
		border-top: 1px solid var(--loaf-border-color);
	}

	.btn {
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface-secondary);
		color: var(--loaf-text);
		font: inherit;
		font-size: 0.8125rem;
		cursor: pointer;
	}

	.btn:hover {
		background: var(--loaf-elevated);
	}

	.btn:focus-visible {
		outline: 2px solid var(--loaf-focus-ring);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.copy,
		.btn {
			transition: none;
		}
	}
</style>