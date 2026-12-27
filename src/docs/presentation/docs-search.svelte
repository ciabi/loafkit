<script lang="ts">
	import { tick } from 'svelte';
	import CloseIcon from '@iconify-svelte/hugeicons/cancel-01';
	import BookIcon from '@iconify-svelte/hugeicons/book-open-01';
	import HashtagIcon from '@iconify-svelte/hugeicons/hashtag';
	import SearchIcon from '$components/icons/search.svelte';
	import DialogContainer from '$lib/components/dialog/DialogContainer.svelte';
	import Input from '$lib/components/inputs-and-buttons/Input.svelte';
	import { highlightMatches, searchDocs, type SearchEntry } from '../search';
	import Card from '$components/misc/Card.svelte';

	let { entries, shortcut = true }: { entries: SearchEntry[]; shortcut?: boolean } = $props();
	const id = $props.id();

	let open = $state(false);
	let query = $state('');
	let close = $state<() => void>(() => {});
	let returnFocus: HTMLElement | null = null;
	let panel: HTMLDivElement;

	const results = $derived(searchDocs(entries, query));
	const resultCount = $derived(
		results.reduce((count, result) => count + 1 + result.children.length, 0)
	);

	async function show(event?: MouseEvent) {
		if (document.querySelector('dialog[open]')) return;
		returnFocus =
			event?.currentTarget instanceof HTMLElement
				? event.currentTarget
				: document.activeElement instanceof HTMLElement
					? document.activeElement
					: null;
		query = '';
		open = true;
		await tick();
		panel.querySelector('input')?.focus();
	}

	function keydown(event: KeyboardEvent) {
		if (
			!shortcut ||
			event.defaultPrevented ||
			event.repeat ||
			event.altKey ||
			!(event.ctrlKey || event.metaKey) ||
			event.key.toLowerCase() !== 'k'
		)
			return;
		if (
			event.target instanceof Element &&
			event.target.closest(
				'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]'
			)
		)
			return;
		if (document.querySelector('dialog[open]')) return;
		event.preventDefault();
		void show();
	}
</script>

<svelte:window onkeydown={keydown} />

<button type="button" onclick={show} aria-haspopup="dialog">
	<SearchIcon width="1rem" height="1rem" aria-hidden="true" />search docs{#if shortcut}<span
			class="loaf-subtext">Ctrl / ⌘ K</span
		>{/if}
</button>

<DialogContainer
	{id}
	bind:open
	bind:close
	aria-labelledby={`${id}-title`}
	onClose={() => returnFocus?.isConnected && returnFocus.focus()}
>
	<div class="dialog-body docs-search" bind:this={panel}>
		{#snippet highlighted(text: string)}
			{#each highlightMatches(text, query) as segment, index (index)}
				{#if segment.matched}<mark>{segment.text}</mark>{:else}{segment.text}{/if}
			{/each}
		{/snippet}

		<div class="docs-search__header">
			<h2 id={`${id}-title`}>search docs</h2>
			<button type="button" aria-label="close search" onclick={() => close()}>
				<CloseIcon width="1.25rem" height="1.25rem" aria-hidden="true" />
			</button>
		</div>

		<label for={`${id}-query`}>what are you looking for?</label>
		<Input
			id={`${id}-query`}
			type="search"
			bind:value={query}
			placeholder="find a component, heading or API term."
			aria-describedby={`${id}-status`}
			autocomplete="off"
		/>

		<p id={`${id}-status`} role="status">
			{!query.trim() ? '' : resultCount ? `` : 'no matches. try a component name or fewer words.'}
		</p>

		{#if results.length}
			<!-- Result links provide native keyboard activation; clicks bubble here only to close the dialog. -->
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
			<nav
				class="docs-search__results"
				aria-label="search results"
				onclick={(event) => {
					if (event.target instanceof Element && event.target.closest('a[href]')) close();
				}}
			>
				{#each results as result (result.entry.href)}
					<Card padded={false} href={result.entry.href}>
						<span class="docs-search__link">
							{#if result.kind === 'doc'}
								<BookIcon class="docs-search__icon" aria-hidden="true" />
							{:else}
								<HashtagIcon class="docs-search__icon" aria-hidden="true" />
							{/if}
							<span class="docs-search__desc">
								<span class="docs-search__title">{@render highlighted(result.entry.title)}</span>
								<span class="loaf-subtext">{result.entry.section.replaceAll('-', ' ')}</span>
								<span class="loaf-subtext">{@render highlighted(result.excerpt)}</span>
							</span>
						</span>
					</Card>

					{#if result.children.length}
						<div class="docs-search__children">
							{#each result.children as child (child.entry.href)}
								<Card padded={false} href={child.entry.href}>
									<span class="docs-search__link">
										<HashtagIcon class="docs-search__icon" aria-hidden="true" />
										<span class="docs-search__desc">
											<span class="docs-search__title">{@render highlighted(child.entry.title)}</span>
											<span class="loaf-subtext">{child.entry.section.replaceAll('-', ' ')}</span>
											<span class="loaf-subtext">{@render highlighted(child.excerpt)}</span>
										</span>
									</span>
								</Card>
							{/each}
						</div>
					{/if}
				{/each}
			</nav>
		{/if}
	</div>
</DialogContainer>

<style>
	.docs-search {
		width: min(38rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 3rem);
		align-items: stretch;
		gap: 0.75rem;
	}
	.docs-search__header {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		width: 100%;
		gap: 1rem;
	}
	.docs-search__header h2 {
		grid-column: 2;
		text-align: center;
	}
	.docs-search__header button {
		grid-column: 3;
		justify-self: end;
		background-color: transparent;
	}
	.docs-search h2,
	.docs-search p {
		margin: 0;
	}
	.docs-search__results {
		overflow-y: auto;
		min-height: 0;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		--fade-size: 1.5rem;
		padding-block: var(--fade-size);
		margin-block: calc(var(--fade-size) * -0.5);
		mask-image: linear-gradient(
			to bottom,
			transparent,
			black var(--fade-size),
			black calc(100% - var(--fade-size)),
			transparent
		);
	}
	.docs-search__results > :global(*) {
		flex-shrink: 0;
	}
	.docs-search ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.docs-search li + li {
		border-top: 1px solid var(--loaf-border-color);
	}
	.docs-search__link {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		overflow-wrap: anywhere;
	}
	:global(.docs-search__icon) {
		flex: 0 0 1.1rem;
		width: 1.1rem;
		height: 1.1rem;
	}
	.docs-search__desc {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 0.25rem;
	}
	.docs-search__title {
		font-weight: 500;
	}
	.docs-search__children {
		padding-left: 1.5rem;
		border-left: 3px solid var(--loaf-border-color);
		gap: 0.5rem;
		display: flex;
		flex-direction: column;
	}
	.docs-search mark {
		background: transparent;
		color: var(--loaf-text);
		font-weight: 700;
		text-decoration: underline;
		text-decoration-color: var(--loaf-accent-secondary);
		text-underline-offset: 0.12em;
	}
</style>
