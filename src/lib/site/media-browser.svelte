<script lang="ts">
	import './examples.css';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Tags from '../components/misc/Tags.svelte';
	let kind = $state('Episode');
	let selected = $state(1);
	let completed = $state<string[]>([]);
	let onlyNew = $state(false);
	const entries = $derived(
		Array.from({ length: 6 }, (_, index) => index + (kind === 'Episode' ? 1 : 12))
	);
	const key = $derived(`${kind}${String(selected).padStart(2, '0')}`);
	function toggle() {
		completed = completed.includes(key)
			? completed.filter((item) => item !== key)
			: [...completed, key];
	}
</script>

<section class="workflow" aria-label="Episode and chapter browser">
	<div class="workflow__heading">
		<h2>Pick up where you paused</h2>
		<Tags tags={[{ name: 'Numbered sample catalog' }]} />
	</div>
	<Switcher ariaLabel="Media format"
		>{#each ['Episode', 'Chapter'] as format (format)}<button
				class:active={kind === format}
				aria-pressed={kind === format}
				onclick={() => {
					kind = format;
					selected = format === 'Episode' ? 1 : 12;
				}}>{format === 'Episode' ? 'Anime' : 'Manga'}</button
			>{/each}</Switcher
	>
	<Toggle
		title="Hide completed"
		enabled={onlyNew}
		onClick={() => {
			onlyNew = !onlyNew;
		}}
		full
	/>
	<div class="media__layout">
		<div class="media__entries" aria-label="Entries">
			{#each entries.filter((number) => !onlyNew || !completed.includes(`${kind}${String(number).padStart(2, '0')}`)) as number (number)}<button
					aria-pressed={selected === number}
					onclick={() => (selected = number)}
					>{kind}{String(number).padStart(2, '0')}{completed.includes(
						`${kind}${String(number).padStart(2, '0')}`
					)
						? ' · Done'
						: ''}</button
				>{/each}{#if onlyNew && entries.every( (number) => completed.includes(`${kind}${String(number).padStart(2, '0')}`) )}<p
				>
					All caught up. Turn off the filter to revisit an entry.
				</p>{/if}
		</div>
		<div class="media__detail">
			<h3>{key}</h3>
			<p>
				No player, pages, or story content in this demo. Explore selection and progress tracking.
			</p>
			<button class="button--primary" aria-pressed={completed.includes(key)} onclick={toggle}
				>{completed.includes(key) ? 'Undo completed' : 'Mark completed'}</button
			>
			<div class="workflow__actions">
				<button disabled={selected === entries[0]} onclick={() => selected--}>Previous</button
				><button disabled={selected === entries[entries.length - 1]} onclick={() => selected++}
					>Next</button
				>
			</div>
		</div>
	</div>
	<p class="workflow__status" role="status">{completed.length} entries completed locally.</p>
</section>

<style>
	.media__layout {
		display: grid;
		grid-template-columns: minmax(8rem, 0.7fr) 1.3fr;
		gap: 1rem;
	}
	.media__entries,
	.media__detail {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.75rem;
	}
	.media__detail {
		align-items: flex-start;
	}
	@media (max-width: 34rem) {
		.media__layout {
			grid-template-columns: 1fr;
		}
		.media__entries {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
