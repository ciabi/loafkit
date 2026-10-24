<script lang="ts">
	import './examples.css';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Tags from '../components/misc/Tags.svelte';
	let filter = $state('all');
	let books = $state([
		{ name: 'The Design of Everyday Things', author: 'Don Norman', pages: 368, page: 82 },
		{ name: 'A Room of One’s Own', author: 'Virginia Woolf', pages: 128, page: 34 },
		{ name: 'The Time Machine', author: 'H. G. Wells', pages: 118, page: 0 }
	]);
	let status = $state('Sample editions and progress. Changes stay local.');
	function advance(name: string, amount: number) {
		books = books.map((book) =>
			book.name === name
				? { ...book, page: Math.max(0, Math.min(book.pages, book.page + amount)) }
				: book
		);
		const book = books.find((book) => book.name === name)!;
		status = `${book.name}: page ${book.page} of ${book.pages}.`;
	}
</script>

<section class="workflow" aria-label="Multi-book tracking">
	<div class="workflow__heading">
		<h2>More than one bookmark</h2>
		<Tags
			tags={[{ name: `${books.filter((book) => book.page === book.pages).length} finished` }]}
		/>
	</div>
	<Selector
		id="books-filter"
		title="Shelf"
		ariaLabel="Filter books"
		selected={filter}
		options={[
			{ value: 'all', text: 'All books' },
			{ value: 'reading', text: 'Reading now' },
			{ value: 'later', text: 'To read' },
			{ value: 'finished', text: 'Finished' }
		]}
		onSelect={(value) => (filter = value)}
	/>
	<ul class="workflow__list">
		{#each books.filter((book) => filter === 'all' || (filter === 'reading' && book.page > 0 && book.page < book.pages) || (filter === 'later' && book.page === 0) || (filter === 'finished' && book.page === book.pages)) as book (book.name)}<li
				class="workflow__item book"
			>
				<div class="workflow__row">
					<div>
						<h3>{book.name}</h3>
						<p class="workflow__meta">{book.author}</p>
					</div>
					<span class="workflow__meta">{book.page} / {book.pages} pages</span>
				</div>
				<progress value={book.page} max={book.pages} aria-label={`${book.name} progress`}
				></progress>
				<div class="workflow__actions">
					<button disabled={book.page === 0} onclick={() => advance(book.name, -10)}
						>−10 pages</button
					><button disabled={book.page === book.pages} onclick={() => advance(book.name, 10)}
						>+10 pages</button
					><button
						disabled={book.page === book.pages}
						onclick={() => advance(book.name, book.pages)}>Finish book</button
					>
				</div>
			</li>{/each}
	</ul>
	{#if !books.some((book) => filter === 'all' || (filter === 'reading' && book.page > 0 && book.page < book.pages) || (filter === 'later' && book.page === 0) || (filter === 'finished' && book.page === book.pages))}<p
			class="workflow__empty"
		>
			No books on this shelf yet. Pick another shelf to update your progress.
		</p>{/if}
	<p class="workflow__status" role="status">{status}</p>
</section>

<style>
	.book {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
</style>
