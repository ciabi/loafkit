<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
		class?: string;
		style?: string;
	}

	let { children, class: className = '', style }: Props = $props();
</script>

<div class="table-frame {className}" {style}>
	<div class="table-scroll">
		<table>
			{@render children?.()}
		</table>
	</div>
</div>

<style>
	.table-frame {
		padding: var(--loaf-spacing-sm);
		border-radius: var(--loaf-panel-radius);
		background: var(--loaf-surface-raised);
		box-shadow: var(--loaf-sheen);
	}

	.table-scroll {
		border-radius: var(--loaf-radius-md-lg);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-sheen);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		overflow: auto;
	}

	/* Slotted rows belong to the caller's scope, so table parts are styled from the frame root. */
	.table-frame :global(table) {
		width: 100%;
		border-collapse: collapse;
		border-spacing: 0;
		border-radius: 0;
		background: transparent;
		overflow: visible;
		color: var(--loaf-text);
		font-size: var(--loaf-font-size-sm);
		line-height: var(--loaf-line-height-normal);
	}

	.table-frame :global(th),
	.table-frame :global(td) {
		padding: var(--loaf-spacing-md) var(--loaf-spacing-lg);
		text-align: start;
		vertical-align: top;
	}

	.table-frame :global(thead) {
		background: color-mix(in srgb, var(--loaf-text) 6%, transparent);
		padding: var(--loaf-spacing-md);
	}

	.table-frame :global(thead th) {
		padding: var(--loaf-spacing-sm) var(--loaf-spacing-lg);
		color: var(--loaf-text-muted);
		font-size: var(--loaf-font-size-xs);
		font-weight: var(--loaf-font-weight-medium);
		white-space: nowrap;
	}

	.table-frame :global(tbody td) {
		color: var(--loaf-text-muted);
	}

	/* A row header names its row, so it stays readable and hugs its content. */
	.table-frame :global(tbody th) {
		color: var(--loaf-text);
		font-weight: var(--loaf-font-weight-medium);
		width: 1%;
		min-width: 12.5rem;
	}

	.table-frame :global(td strong) {
		color: var(--loaf-text);
		font-weight: var(--loaf-font-weight-semibold);
	}

	.table-frame :global(tbody tr + tr td),
	.table-frame :global(tbody tr + tr th) {
		border-block-start: var(--loaf-border-width) solid var(--loaf-border-color);
	}

	.table-frame :global(tbody tr) {
		transition: background-color var(--loaf-duration-hover) var(--loaf-ease-out);
	}

	@media (hover: hover) {
		.table-frame :global(tbody tr:hover) {
			background: var(--loaf-hover-overlay);
		}
	}
</style>
