<script lang="ts">
	import Card from '../components/misc/Card.svelte';
	import Tags from '../components/misc/Tags.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import PickerDialog from '../components/dialog/PickerDialog.svelte';
	let shelf = $state('Read later');
	let filter = $state('all');
	let picking = $state(false);
	let close = $state<() => void>(() => {});
	const books = [
		{
			name: 'A place to begin',
			description: 'Small rituals for making room to read.',
			category: 'Essays',
			time: '8 min'
		},
		{
			name: 'The garden after rain',
			description: 'Notes from a very slow Sunday.',
			category: 'Field notes',
			time: '12 min'
		},
		{
			name: 'Things worth keeping',
			description: 'A collection of everyday discoveries.',
			category: 'Essays',
			time: '6 min'
		}
	];
</script>

<div class="reading-room">
	<div class="reading-room__heading">
		<div>
			<h2>The reading room</h2>
			<p>A little space for your next good read.</p>
		</div>
		<button onclick={() => (picking = true)}>Move collection</button>
	</div>
	<Selector
		id="reading-filter"
		title="Show"
		ariaLabel="Filter reading collection"
		selected={filter}
		options={[
			{ value: 'all', text: 'Everything' },
			{ value: 'Essays', text: 'Essays' },
			{ value: 'Field notes', text: 'Field notes' }
		]}
		onSelect={(value) => (filter = value)}
	/>
	<div class="reading-room__books">
		{#each books.filter((book) => filter === 'all' || book.category === filter) as book (book.name)}
			<Card variant="ghost"
				><div class="reading-room__book">
					<h3>{book.name}</h3>
					<p>{book.description}</p>
					<Tags tags={[{ name: book.category }, { name: book.time }]} />
				</div></Card
			>
		{/each}
	</div>
	<p class="reading-room__status" role="status">Saved to {shelf.toLowerCase()}</p>
</div>
{#if picking}
	<PickerDialog
		id="reading-shelf"
		title="Choose a shelf"
		description="Move this collection to a shelf."
		items={[{ text: 'Read later' }, { text: 'Reading now' }, { text: 'Favorites' }]}
		onSelect={(item) => {
			shelf = item.text ?? shelf;
			close();
		}}
		bind:close
		onClose={() => (picking = false)}
		buttons={[{ text: 'Cancel' }]}
	/>
{/if}

<style>
	.reading-room {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
	}
	.reading-room__heading {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}
	h2,
	h3,
	p {
		margin: 0;
	}
	h2 {
		font-size: 1.5rem;
		line-height: 1.2;
	}
	h3 {
		font-size: 1.1rem;
	}
	p {
		line-height: 1.6;
	}
	.reading-room__books {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
	}
	.reading-room__book {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-block: 0.5rem;
	}
	.reading-room__book p {
		font-size: 0.9rem;
	}
	.reading-room__status {
		font-size: 0.85rem;
	}
	@media (max-width: 48rem) {
		.reading-room__books {
			grid-template-columns: 1fr;
		}
	}
</style>
