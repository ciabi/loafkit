<script lang="ts">
	import '../examples/examples.css';
	import Selector from '../../components/inputs-and-buttons/Selector.svelte';
	import Tags from '../../components/misc/Tags.svelte';
	import Card from '../../components/misc/Card.svelte';
	let { compact = false }: { compact?: boolean } = $props();
	let filter = $state('all');
	let books = $state([
		{ name: 'The Design of Everyday Things', author: 'Don Norman', pages: 368, page: 82 },
		{ name: 'A Room of One’s Own', author: 'Virginia Woolf', pages: 128, page: 34 },
		{ name: 'The Time Machine', author: 'H. G. Wells', pages: 118, page: 0 }
	]);
	let status = $state('');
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

<section class="workflow" aria-label="multi-book tracking">
	<div class="workflow__heading">
		<h2>your bookshelf</h2>
		<Tags
			tags={[{ name: `${books.filter((book) => book.page === book.pages).length} finished` }]}
		/>
	</div>
	{#if !compact}<Selector
			id="books-filter"
			label="Shelf"
			aria-label="filter books"
			selected={filter}
			options={[
				{ value: 'all', label: 'all books' },
				{ value: 'reading', label: 'reading now' },
				{ value: 'later', label: 'to read' },
				{ value: 'finished', label: 'finished' }
			]}
			onValueChange={(value) => (filter = value)}
		/>{/if}
	<ul class="workflow__list">
		{#each books
			.filter((book) => filter === 'all' || (filter === 'reading' && book.page > 0 && book.page < book.pages) || (filter === 'later' && book.page === 0) || (filter === 'finished' && book.page === book.pages))
			.slice(0, compact ? 1 : books.length) as book (book.name)}<li>
				<Card variant="elevated"
					><div class="book">
						<div class="book__cover" aria-hidden="true">
							<span>{book.name}</span><small>{book.author}</small>
						</div>
						<div class="book__details">
							<div class="workflow__row">
								<div>
									<h3>{book.name}</h3>
									<p class="workflow__meta">
										{book.author} · {book.page === 0
											? 'To read'
											: book.page === book.pages
												? 'Finished'
												: 'Reading now'}
									</p>
								</div>
								<span class="workflow__meta">{book.page} / {book.pages} pages</span>
							</div>
							<progress value={book.page} max={book.pages} aria-label={`${book.name} progress`}
							></progress>
							<div class="workflow__actions">
								<button
									class="workflow__secondary"
									disabled={book.page === 0}
									onclick={() => advance(book.name, -10)}>−10 pages</button
								><button
									class="loaf-primary"
									disabled={book.page === book.pages}
									onclick={() => advance(book.name, 10)}>+10 pages</button
								><button
									class="workflow__secondary"
									disabled={book.page === book.pages}
									onclick={() => advance(book.name, book.pages)}>finish book</button
								>
							</div>
						</div>
					</div></Card
				>
			</li>{/each}
	</ul>
	{#if !books.some((book) => filter === 'all' || (filter === 'reading' && book.page > 0 && book.page < book.pages) || (filter === 'later' && book.page === 0) || (filter === 'finished' && book.page === book.pages))}<p
			class="workflow__empty"
		>
			no books on this shelf yet. pick another shelf to update your progress.
		</p>{/if}
	<p class="workflow__status" role="status">{status}</p>
</section>

<style>
	.book {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}
	.book__details {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
	}
	.book__cover {
		aspect-ratio: 2 / 3;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 0.75rem 0.5rem 0.75rem 0.875rem;
		background: var(--loaf-surface);
		border: 1px solid var(--loaf-border-color);
		border-radius: 2px var(--loaf-radius-sm) var(--loaf-radius-sm) 2px;
		box-shadow: inset 4px 0 0 var(--loaf-border-color);
		font-size: 0.8rem;
		line-height: 1.3;
		font-weight: 600;
	}
	.book__cover small {
		font-size: 0.65rem;
		font-weight: 400;
	}
	@media (max-width: 48rem) {
		.book {
			grid-template-columns: 4.5rem minmax(0, 1fr);
			gap: 0.75rem;
		}
		.book__cover {
			padding: 0.5rem 0.375rem 0.5rem 0.625rem;
			font-size: 0.7rem;
		}
	}
</style>