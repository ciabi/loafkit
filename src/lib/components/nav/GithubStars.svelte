<script lang="ts">
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import GithubIcon from '../icons/github.svelte';
	interface Props extends Omit<HTMLAnchorAttributes, 'href' | 'children'> {
		repository: string;
		count?: number | null;
	}
	let { repository, count, class: className = '', style, ...rest }: Props = $props();
	const validRepository = $derived(
		/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository) &&
			!repository.split('/').some((part) => part === '.' || part === '..')
	);
	const displayCount = $derived(
		typeof count === 'number' && Number.isSafeInteger(count) && count >= 0
			? count.toLocaleString('en-US')
			: null
	);
</script>

{#if validRepository}
	<a {...rest} href={`https://github.com/${repository}`} class="loaf-button github-stars {className}" {style}>
		<GithubIcon width="20" height="20" aria-hidden="true" />
		<span>Star {repository} on GitHub</span>
		{#if displayCount !== null}<span
				class="github-stars__count"
				aria-label={`${displayCount} stars`}>{displayCount}</span
			>{/if}
	</a>
{:else}
	<span class="github-stars__error {className}" {style}>Enter a GitHub repository as owner/repository.</span>
{/if}

<style>
	.github-stars {
		display: inline-flex;
		align-items: center;
		gap: var(--loaf-spacing-sm);
		max-width: 100%;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	a {
	    --loaf-button-bg: var(--loaf-text);
		color: var(--loaf-surface);
	}
	.github-stars__count {
		font-variant-numeric: tabular-nums;
		border-left: 1px solid var(--loaf-border-color);
		padding-left: var(--loaf-spacing-sm);
	}
</style>
