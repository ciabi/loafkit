<script lang="ts">
	import ExternaLLinkIcon from '../icons/external-link.svelte';
	import type { Snippet } from 'svelte';
	interface Props {
		href: string;
		title?: string;
		children: Snippet;
		class?: string;
		style?: string;
	}

	let { href, title = href, children, class: className = '', style }: Props = $props();
</script>

<a {href} class="link {className}" {style} {title}>
	<ExternaLLinkIcon aria-hidden="true" class="link__icon" />{@render children()}
</a>

<style>
	.link {
		color: var(--loaf-accent-secondary);
	}

	:global(.link__icon) {
		display: inline-block;
		width: 1em;
		height: 1em;
		margin-inline-end: var(--loaf-spacing-xs);
		vertical-align: -0.125em;
	}
</style>
