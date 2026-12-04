<script lang="ts">
	import './examples.css';
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import PasteIcon from '@iconify-svelte/hugeicons/clipboard-paste';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import Emoticon from '../components/misc/Emoticon.svelte';

	let { compact = false }: { compact?: boolean } = $props();
	const qualityLabelId = $props.id();
	let url = $state('');
	let mode = $state('auto');
	let tab = $state('save');
	let quality = $state('1080');
	let format = $state('mp3');
	let metadata = $state(true);
	let error = $state('');
	let status = $state('');
	let queue = $state<{ id: number; host: string; mode: string; quality: string }[]>([]);

	function simulate() {
		error = '';
		try {
			const parsed = new URL(url);
			if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error();
			queue = [
				{
					id: Date.now(),
					host: parsed.hostname.toLowerCase(),
					mode,
					quality: mode === 'audio' ? format : `${quality}p`
				},
				...queue
			];
			status = `demo ready: ${mode} from ${parsed.hostname.toLowerCase()}. no download occurred.`;
		} catch {
			error = 'enter a complete http or https link to simulate a download.';
		}
	}

	async function paste() {
		try {
			url = await navigator.clipboard.readText();
			error = '';
		} catch {
			error = 'clipboard access is unavailable. paste a link into the field yourself.';
		}
	}
</script>

<section
	class="workflow downloader"
	class:downloader--compact={compact}
	aria-label="simulated media downloader"
>
	<div class="workflow__heading">
		<Switcher aria-label="downloader section"
			>{#each ['save', 'settings', 'about'] as item (item)}<button
					class:loaf-active={tab === item}
					aria-pressed={tab === item}
					onclick={() => (tab = item)}>{item}</button
				>{/each}</Switcher
		>
	</div>
	{#if tab === 'save'}
		<div class="downloader__center">
			<Emoticon emotion="strawhat" size="small" alt="ready for a link" />
			<p class="loaf-subtext"> video downloader example. a tribute to <a href="https://cobalt.tools/">cobalt.tools</a>, which inspired loafkit</p>
		</div>
		<form
			class="downloader__form"
			onsubmit={(event) => {
				event.preventDefault();
				simulate();
			}}
		>
			<Input
				minWidth="0"
				id="download-url"
				placeholder="paste the link here"
				aria-label="media link"
				bind:value={url}
				aria-invalid={!!error}
				aria-describedby="download-error"
			/><button class="loaf-primary" aria-label="simulate download" disabled={!url.trim()}
				><DownloadIcon width="1.25rem" height="1.25rem" aria-hidden="true" />start</button
			>
		</form>
		{#if error}<p id="download-error" role="alert">{error}</p>{/if}

		<div class="workflow__actions">
			<Switcher aria-label="download mode"
				>{#each ['auto', 'audio', 'mute'] as item (item)}<button
						class:loaf-active={mode === item}
						aria-pressed={mode === item}
						onclick={() => (mode = item)}>{item}</button
					>{/each}</Switcher
			>
			<button onclick={() => paste()}
				><PasteIcon width="1.25rem" height="1.25rem" aria-hidden="true" />paste</button
			><button
				onclick={() => {
					url = 'https://example.com/media/01';
					error = '';
				}}>use example url</button
			>
		</div>
		{#if queue.length}<div class="downloader__queue">
				<div class="workflow__row">
					<h3>demo results</h3>
					<button
						onclick={() => {
							queue = [];
							status = 'demo results cleared.';
						}}>clear</button
					>
				</div>
				{#each queue.slice(0, compact ? 2 : 6) as item (item.id)}<div
						class="workflow__item workflow__row"
					>
						<div>
							<strong>{item.host}</strong>
							<p class="workflow__meta">{item.mode} · {item.quality} · simulated</p>
						</div>
						<button
							onclick={() => {
								queue = queue.filter((result) => result.id !== item.id);
								status = 'demo result removed.';
							}}>remove</button
						>
					</div>{/each}
			</div>{/if}
	{:else if tab === 'settings'}
		<Field>
			<FieldLabel id={qualityLabelId}>video quality</FieldLabel>
			<Switcher id="download-quality" aria-labelledby={qualityLabelId}>
				{#each ['720', '1080', '2160'] as value (value)}
					<button
						type="button"
						class:loaf-active={quality === value}
						aria-pressed={quality === value}
						onclick={() => (quality = value)}>{value}p</button
					>
				{/each}
			</Switcher>
		</Field>
		<Selector
			id="download-format"
			label="audio format"
			aria-label="audio format"
			selected={format}
			options={['mp3', 'opus', 'wav'].map((value) => ({ value, label: value }))}
			onValueChange={(value) => (format = value)}
		/>
		<Toggle
			label="keep metadata"
			checked={metadata}
			onclick={() => {
				metadata = !metadata;
			}}
			fullWidth
		/>
		<p class="downloader__filename">
			media-01.{mode === 'audio' ? format : 'mp4'} · {mode === 'audio' ? format : `${quality}p`}
		</p>
	{:else}			<p> video downloader example. a tribute to <a href="https://cobalt.tools/">cobalt.tools</a>, which inspired loafkit</p>
{/if}
	<p class="workflow__status" role="status">{status}</p>
</section>

<style>
	.downloader__filename {
		font-family: var(--loaf-font-mono, 'Fira Mono', monospace);
		padding: 1rem;
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface-secondary);
	}
	.downloader {
		max-width: 44rem;
		margin-inline: auto;
	}
	.downloader--compact {
		min-height: 0;
	}
	.downloader__center {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding-block: 1.5rem 0.5rem;
		margin-top: 0;
	}
	.downloader--compact .downloader__center {
		padding-block: 0.5rem;
	}
	.downloader > .workflow__status {
		margin-top: 0;
		padding-top: 1rem;
	}
	.downloader__form {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.downloader__form :global(.input-wrapper) {
		flex: 1;
		min-width: 0;
	}
	.downloader__queue {
		margin-top: 1rem;
	}
	@media (max-width: 48rem) {
		.downloader__form {
			flex-wrap: wrap;
		}
		.downloader__form :global(.input-wrapper) {
			flex-basis: 100%;
		}
	}
</style>
