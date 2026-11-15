<script lang="ts">
	import { onMount, tick } from 'svelte';
	import './examples.css';
	import Card from '../components/misc/Card.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Navbar from '../components/nav/Navbar.svelte';
	import NavTab from '../components/nav/NavTab.svelte';
	import SubNav from '../components/nav/SubNav.svelte';
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import DialogContainer from '../components/dialog/DialogContainer.svelte';
	import DialogButton from '../components/dialog/DialogButton.svelte';
	import StarIcon from '@iconify-svelte/hugeicons/star';
	import { createDialog } from '../state/dialogs';
	import {
		fallbackCatalog,
		enrichEntries,
		validEntry,
		type Entry,
		type Kind
	} from './anime-manga-tracker.js';

	let { compact = false } = $props<{ compact?: boolean }>();
	const id = $props.id();
	const storageKey = 'loafkit-anime-manga-v1';
	
	// Crucial: entries must be defined with $state for reactive updates in Svelte 5
	let entries = $state<Entry[]>([
		{
			"id": "mal-13",
			"kind": "anime",
			"title": "One Piece",
			"total": null,
			"status": "active",
			"progress": 1100,
			"rating": null,
			"start": "2023-01-01",
			"end": "",
			"repeats": 0,
			"notes": "Ongoing masterpiece"
		},
		{
			"id": "mal-11",
			"kind": "anime",
			"title": "Naruto",
			"total": 700,
			"status": "completed",
			"progress": 700,
			"rating": 9,
			"start": "2020-05-10",
			"end": "2021-02-15",
			"repeats": 0,
			"notes": "Classic series"
		},
		{
			"id": "mal-12",
			"kind": "anime",
			"title": "Bleach",
			"total": 686,
			"status": "completed",
			"progress": 686,
			"rating": 8,
			"start": "2021-03-01",
			"end": "2021-12-25",
			"repeats": 0,
			"notes": "Soul Society arc was the peak"
		},
		{
			"id": "mal-155447",
			"kind": "manga",
			"title": "Gachiakuta",
			"total": null,
			"status": "active",
			"progress": 120,
			"rating": null,
			"start": "2024-06-15",
			"end": "",
			"repeats": 0,
			"notes": "Incredible art style"
		},
		{
			"id": "mal-91941",
			"kind": "manga",
			"title": "Made in Abyss",
			"total": null,
			"status": "active",
			"progress": 67,
			"rating": null,
			"start": "2023-08-20",
			"end": "",
			"repeats": 0,
			"notes": "Beautiful but terrifying"
		},
		{
			"id": "mal-642",
			"kind": "manga",
			"title": "Vinland Saga",
			"total": null,
			"status": "active",
			"progress": 210,
			"rating": null,
			"start": "2022-11-01",
			"end": "",
			"repeats": 0,
			"notes": "I have no enemies"
		},
		{
			"id": "mal-126287",
			"kind": "anime",
			"title": "Frieren: Beyond Journey's End",
			"total": null,
			"status": "active",
			"progress": 130,
			"rating": null,
			"start": "2024-01-10",
			"end": "",
			"repeats": 0,
			"notes": "Amazing pacing and emotional depth"
		},
		{
			"id": "mal-99616",
			"kind": "manga",
			"title": "The Promised Neverland",
			"total": 181,
			"status": "completed",
			"progress": 181,
			"rating": 9,
			"start": "2019-04-01",
			"end": "2020-06-15",
			"repeats": 0,
			"notes": "First arc was flawless"
		}
	]);

	let kind = $state<Kind>('anime');
	let filter = $state('all');
	let search = $state('');
	let feedback = $state('');
	let draft = $state<Entry | null>(null);
	let error = $state('');
	let confirming = $state(false);
	let close = $state<() => void>(() => {});
	let cancelDelete = $state<HTMLButtonElement>();
	let deleteAction = $state<HTMLButtonElement>();
	const unit = $derived(kind === 'anime' ? 'Episodes' : 'Chapters');
	const statuses = $derived([
		{ value: 'active', label: kind === 'anime' ? 'Watching' : 'Reading' },
		{ value: 'completed', label: 'Completed' },
		{ value: 'planning', label: 'Planning' }
	]);
	const visible = $derived(
		entries.filter(
			(item) =>
				item.kind === kind &&
				!item.deleted &&
				(filter === 'all' || item.status === filter) &&
				item.title.toLowerCase().includes(search.trim().toLowerCase())
		)
	);

	function persist() {
		try {
			localStorage.setItem(storageKey, JSON.stringify(entries));
		} catch {
			feedback = 'Changes are kept for this visit; browser storage is unavailable.';
		}
	}
	
	function edit(item: Entry) {
		draft = { ...item };
		error = '';
		confirming = false;
	}

	function save(event: SubmitEvent) {
		event.preventDefault();
		if (!draft || !validEntry(draft)) {
			error =
				'Use whole, nonnegative progress and repeats, progress within the known total, a rating from 0–10 or blank, and an end date on or after the start date.';
			return;
		}

		// Find the index of the existing entry
		const index = entries.findIndex((item) => item.id === draft!.id);

		if (index !== -1) {
			// Update the entry if it exists
			entries[index] = draft;
		} else {
			// Add as a new entry if it doesn't exist
			entries.push(draft);
		}

		feedback = `${draft.title} saved.`;
		persist();
		close();
	}
</script>

<section
	class="workflow tracker"
	class:tracker--compact={compact}
	aria-label="Anime and manga tracker"
>

	<div class="tracker__layout">
		<aside class="tracker__sidebar" aria-label="Filter titles">
			<div
				class="tracker__nav"
				onclick={(event) => {
					const link = (event.target as HTMLElement).closest('.tracker__nav a');
					if (!link) return;
					event.preventDefault();
					kind = link.getAttribute('href') === '#manga' ? 'manga' : 'anime';
				}}
				role="presentation"
			>
				<SubNav
					label="Tracker type"
					currentPath={`#${kind}`}
					items={[{ label: 'Anime', href: '#anime' }, { label: 'Manga', href: '#manga' }]}
				/>
			</div>
			<Selector
				id={`${id}-filter`}
				label="Status"
				aria-label="Filter status"
				bind:selected={filter}
				options={[{ value: 'all', label: 'All statuses' }, ...statuses]}
			/>
			<Field
				><FieldLabel htmlFor={`${id}-search`}>Search titles</FieldLabel><Input
					id={`${id}-search`}
					placeholder="Search titles"
					type="search"
					bind:value={search}
				/></Field
			>
		</aside>
		<div class="tracker__groups">
			{#each statuses as group (group.value)}
				<section class="tracker__group" aria-label={group.label}>
					<h3>{group.label}</h3>
					<div class="tracker__row">
						{#each visible.filter((item) => item.status === group.value) as item (item.id)}
							<Card
								variant="elevated"
								style="--loaf-card-background: var(--loaf-surface); width: 300px;"
								onclick={() => edit(item)}
							>
								<div class="tracker-item__title">{item.title}</div>
								<div class="tracker__metrics">
									<progress
										value={item.total === null ? undefined : item.progress}
										max={item.total ?? undefined}
										aria-label={`${item.title} ${unit.toLowerCase()} progress`}
									></progress>
									<span
										>{item.progress} / {item.total ?? '?'} <small>{unit.toLowerCase()}</small></span
									>
									<span
										class="tracker__rating"
										aria-label={`Rating: ${item.rating === null ? 'unrated' : `${item.rating} out of 10`}`}
										><StarIcon width="1em" height="1em" aria-hidden="true" />{item.rating ??
											'—'}</span
									>
								</div>
							</Card>
						{:else}<p class="tracker__empty">
								No titles{search || filter !== 'all' ? ' match these filters' : ' here yet'}.
							</p>{/each}
					</div>
				</section>
			{/each}
		</div>
	</div>
	<p class="tracker__source">
		<a href="https://myanimelist.net/" target="_blank" rel="noreferrer">MyAnimeList</a> /
		<a href="https://www.viz.com/" target="_blank" rel="noreferrer">VIZ</a>
	</p>
	<p class="workflow__status" role="status">{feedback}</p>
</section>

{#if draft}
	<DialogContainer
		id={`${id}-edit`}
		aria-labelledby={`${id}-title`}
		bind:close
		onClose={() => {
			draft = null;
			confirming = false;
		}}
	>
		<form class="dialog-body tracker__dialog" onsubmit={save}>
			<h2 id={`${id}-title`}>{draft.title}</h2>
			<!-- {#if confirming}
				<p>Delete this title and its tracking details?</p>
				<div class="tracker__actions">
					<button type="button" bind:this={cancelDelete} onclick={() => confirmDeletion()}
						>Cancel deletion</button
					>
					<DialogButton
						button={{
							label: 'Delete title',
							color: 'red',
							timeout: 3000,
							action: () => {
								entries = entries.map((item) =>
									item.id === draft!.id && item.kind === draft!.kind
										? { ...item, deleted: true }
										: item
								);
								feedback = `${draft!.title} deleted.`;
								persist();
							}
						}}
						closeFunc={close}
					/>
				</div>
			{:else} -->
			<fieldset class="tracker__fields">
				<legend>Tracking details</legend>
				<Field>
					<FieldLabel htmlFor={`${id}-status`}>Status</FieldLabel>
					<Selector
						id={`${id}-status`}
						label="Status"
						aria-label="Title status"
						bind:selected={draft.status}
						options={statuses}
					/>
				</Field>
				
				<Field
					><FieldLabel htmlFor={`${id}-rating`}>Rating (0–10, blank for unrated)</FieldLabel><Input
						id={`${id}-rating`}
						placeholder="Unrated"
						type="number"
						min={0}
						max={10}
						step="any"
						value={draft.rating ?? ''}
						onValueInput={(event: Event) => {
							const input = event.target as HTMLInputElement;
							draft!.rating = input.value === '' ? null : input.valueAsNumber;
						}}
					/></Field
				>
				<Field
					><FieldLabel htmlFor={`${id}-progress`}
						>{unit} completed{draft.total === null
							? ' (total unknown)'
							: ` (of ${draft.total})`}</FieldLabel
					><Input
						id={`${id}-progress`}
						placeholder="0"
						type="number"
						min={0}
						max={draft.total ?? undefined}
						step={1}
						required
						bind:value={draft.progress}
					/></Field
				>
				<Field
					><FieldLabel htmlFor={`${id}-repeats`}
						>Total {draft.kind === 'anime' ? 'rewatches' : 'rereads'}</FieldLabel
					><Input
						id={`${id}-repeats`}
						placeholder="0"
						type="number"
						min={0}
						step={1}
						required
						bind:value={draft.repeats}
					/></Field
				>
				<Field
					><FieldLabel htmlFor={`${id}-start`}>Start date</FieldLabel><Input
						id={`${id}-start`}
						placeholder=""
						type="date"
						bind:value={draft.start}
					/></Field
				>
				<Field
					><FieldLabel htmlFor={`${id}-end`}>End date</FieldLabel><Input
						id={`${id}-end`}
						placeholder=""
						type="date"
						min={draft.start || undefined}
						bind:value={draft.end}
					/></Field
				>
				<Field class="tracker__notes"
					><FieldLabel htmlFor={`${id}-notes`}>Notes</FieldLabel><Input
						id={`${id}-notes`}
						placeholder="Your notes"
						multiline
						maxLength={2000}
						bind:value={draft.notes}
					/></Field
				>
			</fieldset>
			{#if error}<p class="field__error" role="alert">{error}</p>{/if}
			<div class="tracker__actions">
				<button
					type="button"
					class="loaf-danger"
					onclick={() =>
						createDialog({
							id: 'delete-media',
							type: 'small',
							title: 'remove this listing from your tracker?',
							bodyText: 'will come back when you refresh',
							buttons: [
								{ label: 'cancel' },
								{
									label: 'remove listing',
									color: 'red',
									timeout: 1000,
									action: () => {
										entries = entries.map((item) =>
											item.id === draft!.id && item.kind === draft!.kind
												? { ...item, deleted: true }
												: item
										);
									} 
								}
							]
						})}>Delete</button
				>
				<button type="button" onclick={close}>Cancel</button>
				<button class="loaf-primary" type="submit">Save</button>
			</div>
		</form>
	</DialogContainer>
{/if}

<style>


	.tracker {
		gap: 1rem;
		min-width: 0;
	}

	.tracker {
		padding: clamp(1rem, 2vw, 1.5rem);

	}
	.tracker__nav {
		width: 100%;
	}
	.tracker__row > :global(.card),
	.tracker__sidebar > :global(*),
	.tracker__fields > :global(*) {
		min-width: 0;
		max-width: 100%;
	}
	.tracker__layout {
		display: grid;
		grid-template-columns: minmax(0, 13rem) minmax(0, 1fr);
		gap: 1.5rem;
		align-items: start;
	}
	.tracker__sidebar,
	.tracker__groups,
	.tracker__group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
		min-width: 0;
	}
	.tracker__groups {
		gap: 1.5rem;
	}
	.tracker__row {
		  display: flex;
		  flex-direction: row;
		  flex-wrap: wrap;
		  gap: 1rem;

	}

	
	.tracker-item__title {
		font-weight: 600;
		margin-bottom: 0.75rem;
		overflow-wrap: anywhere;
	}
	.tracker__metrics {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.375rem;
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}
	.tracker__metrics progress {
		grid-column: 1 / -1;
		width: 100%;
		accent-color: var(--loaf-accent);
	}
	.tracker__rating {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}
	.tracker__source,
	.tracker__empty {
		font-size: 0.875rem;
		color: var(--loaf-text-muted);
	}
	.tracker__dialog.dialog-body {
		width: min(38rem, calc(100vw - 2rem));
		max-height: 85dvh;
		overflow: auto;
		align-items: stretch;
		gap: 1rem;
	}
	.tracker__fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}
	.tracker__fields legend {
		margin-bottom: 0.75rem;
	}
	.tracker__fields :global(.tracker__notes) {
		grid-column: 1 / -1;
	}
	.tracker__actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.tracker--compact .tracker__layout {
		grid-template-columns: 1fr;
	}
	@media (max-width: 40rem) {
		.tracker__layout,
		.tracker__fields {
			grid-template-columns: 1fr;
		}
	}
</style>
