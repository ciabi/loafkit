<script lang="ts">
	import './examples.css';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Emoticon from '../components/misc/Emoticon.svelte';
	let { compact = false } = $props<{ compact?: boolean }>();
	let url = $state('');
	let mode = $state('auto');
	let tab = $state('save');
	let quality = $state('1080');
	let format = $state('mp3');
	let metadata = $state(true);
	let error = $state('');
	let status = $state('Simulated downloads only. No links are fetched and no files are saved.');
	let queue = $state<{ id: number; host: string; mode: string; quality: string }[]>([]);
	function simulate() {
		error = '';
		try {
			const parsed = new URL(url);
			if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error();
			queue = [
				{
					id: Date.now(),
					host: parsed.hostname,
					mode,
					quality: mode === 'audio' ? format : `${quality}p`
				},
				...queue
			];
			status = `Demo ready: ${mode} from ${parsed.hostname}. No download occurred.`;
		} catch {
			error = 'Enter a complete http or https link to simulate a download.';
		}
	}
	async function paste(download = false) {
		try {
			url = await navigator.clipboard.readText();
			error = '';
			if (download) simulate();
		} catch {
			error = 'Clipboard access is unavailable. Paste a link into the field yourself.';
		}
	}
</script>

<section
	class="workflow downloader"
	class:downloader--compact={compact}
	aria-label="Simulated media downloader"
>
	<div class="workflow__heading">
		<h2>Save a little something</h2>
		<Switcher ariaLabel="Downloader section"
			>{#each ['save', 'settings', 'about'] as item (item)}<button
					class:active={tab === item}
					aria-pressed={tab === item}
					onclick={() => (tab = item)}>{item}</button
				>{/each}</Switcher
		>
	</div>
	{#if tab === 'save'}
		<div class="downloader__center">
			<Emoticon emotion="happy" size="small" alt="Ready for a link" />
			<p>One link. Your preferred format.</p>
		</div>
		<form
			class="downloader__form"
			onsubmit={(event) => {
				event.preventDefault();
				simulate();
			}}
		>
			<Input
				min_width="0"
				id="download-url"
				placeholder="Paste the link here"
				ariaLabel="Media link"
				bind:value={url}
				ariaInvalid={!!error}
				ariaDescribedBy="download-error"
			/><button class="button--primary" aria-label="Simulate download" disabled={!url.trim()}
				>Save</button
			>
		</form>
		{#if error}<p id="download-error" role="alert">{error}</p>{/if}
		<Switcher ariaLabel="Download mode"
			>{#each ['auto', 'audio', 'mute'] as item (item)}<button
					class:active={mode === item}
					aria-pressed={mode === item}
					onclick={() => (mode = item)}>{item}</button
				>{/each}</Switcher
		>
		<div class="workflow__actions">
			<button onclick={() => paste()}>Paste</button><button onclick={() => paste(true)}
				>Paste and simulate</button
			><button
				onclick={() => {
					url = 'https://example.com/media/01';
					error = '';
				}}>Use sample link</button
			>
		</div>
		{#if queue.length}<div class="downloader__queue">
				<div class="workflow__row">
					<h3>Demo results</h3>
					<button
						onclick={() => {
							queue = [];
							status = 'Demo results cleared.';
						}}>Clear</button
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
								status = 'Demo result removed.';
							}}>Remove</button
						>
					</div>{/each}
			</div>{/if}
	{:else if tab === 'settings'}
		<Selector
			id="download-quality"
			title="Video quality"
			ariaLabel="Video quality"
			selected={quality}
			options={['720', '1080', '2160'].map((value) => ({ value, text: `${value}p` }))}
			onSelect={(value) => (quality = value)}
		/>
		<Selector
			id="download-format"
			title="Audio format"
			ariaLabel="Audio format"
			selected={format}
			options={['mp3', 'opus', 'wav'].map((value) => ({ value, text: value }))}
			onSelect={(value) => (format = value)}
		/>
		<Toggle
			title="Keep metadata"
			enabled={metadata}
			onClick={() => {
				metadata = !metadata;
			}}
			full
		/>
		<p class="workflow__meta">
			Preferences affect the next simulated result. Metadata is {metadata ? 'included' : 'excluded'}
			in this local preference.
		</p>
	{:else}<p>
			A local downloader tribute inspired by cobalt.tools. Try a URL, change formats, and manage
			sample results. This demo has no download service, supported-service claims, or network
			requests.
		</p>{/if}
	<p class="workflow__status" role="status">{status}</p>
</section>

<style>
	.downloader {
		max-width: 44rem;
		margin-inline: auto;
		min-height: min(34rem, calc(100dvh - 5rem));
	}
	.downloader--compact {
		min-height: 0;
	}
	.downloader__center {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding-block: 3rem 1rem;
		margin-top: auto;
	}
	.downloader--compact .downloader__center {
		padding-block: 0.5rem;
	}
	.downloader > .workflow__status {
		margin-top: auto;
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
	@media (max-width: 34rem) {
		.downloader__form {
			flex-wrap: wrap;
		}
		.downloader__form :global(.input-wrapper) {
			flex-basis: 100%;
		}
	}
</style>
