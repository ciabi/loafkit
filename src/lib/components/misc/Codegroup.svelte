<script module lang="ts">
	export interface CodegroupEntry {
		label: string;
		code: string;
		language?: string;
		filename?: string;
	}
</script>

<script lang="ts">
	import Codeblock from './Codeblock.svelte';

	let {
		entries = [],
		'aria-label': ariaLabel,
		class: className = '',
		style
	}: {
		entries?: readonly CodegroupEntry[];
		'aria-label'?: string;
		class?: string;
		style?: string;
	} = $props();
	const id = $props.id();
	let selected = $state(0);
	let active = $derived(Math.min(selected, Math.max(0, entries.length - 1)));

	function navigate(event: KeyboardEvent, index: number) {
		let next: number;
		switch (event.key) {
			case 'ArrowRight':
				next = (index + 1) % entries.length;
				break;
			case 'ArrowLeft':
				next = (index - 1 + entries.length) % entries.length;
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = entries.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		selected = next;
		const tablist = (event.currentTarget as HTMLButtonElement).parentElement;
		const button = tablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
		button?.focus();
	}
</script>

{#if entries.length}
	<div class="codegroup {className}" {style}>
		<div class="codegroup__tabs" role="tablist" aria-label={ariaLabel === undefined ? 'Code examples' : ariaLabel}>
			{#each entries as entry, index (index)}
				<button
					type="button"
					role="tab"
					class="codegroup__tab"
					id={`${id}-tab-${index}`}
					aria-controls={`${id}-panel-${index}`}
					aria-selected={active === index}
					tabindex={active === index ? 0 : -1}
					onclick={() => (selected = index)}
					onkeydown={(event) => navigate(event, index)}>{entry.label}</button
				>
			{/each}
		</div>
		{#each entries as entry, index (index)}
			<div
				class="codegroup__panel"
				role="tabpanel"
				id={`${id}-panel-${index}`}
				aria-labelledby={`${id}-tab-${index}`}
				hidden={active !== index}
				tabindex="0"
			>
				{#if active === index}
					<Codeblock
						code={entry.code}
						language={entry.language}
						title={entry.filename ?? entry.label}
					/>
				{/if}
			</div>
		{/each}
	</div>
{/if}

<style>
	.codegroup {
		min-width: 0;
		max-width: 100%;
	}
	.codegroup__tabs {
		display: flex;
		gap: var(--loaf-spacing-xs);
		overflow-x: auto;
		padding: var(--loaf-spacing-xs);
	}
	.codegroup__tab {
		flex: 0 0 auto;
		min-height: var(--loaf-control-height-sm);
		padding: var(--loaf-control-padding-y-sm) var(--loaf-control-padding-x-md);
		font-size: var(--loaf-font-size-sm);
		white-space: nowrap;
	}
	.codegroup__tab[aria-selected='true'] {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.codegroup__panel {
		min-width: 0;
	}
	@media (pointer: coarse) {
		.codegroup__tab {
			min-height: 2.75rem;
		}
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.codegroup__tab[aria-selected='true'] {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}
</style>
