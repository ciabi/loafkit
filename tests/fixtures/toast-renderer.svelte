<script lang="ts">
	import Toasts from '../../src/lib/components/misc/Toasts.svelte';
	import PinIcon from '@iconify-svelte/hugeicons/pin';
	import type { ToastController, ToastEntry } from '../../src/lib/state/toasts';
	let { toaster, customRenderer = false }: { toaster: ToastController; customRenderer?: boolean } =
		$props();
</script>

{#snippet icon()}<span data-custom-icon><PinIcon width="1.25rem" height="1.25rem" /></span
	>{/snippet}
{#snippet content(entry: ToastEntry)}<strong>garden-notes</strong><button onclick={entry.dismiss}
		>done reading</button
	>{/snippet}
<button
	onclick={() =>
		toaster.show(content, { icon, announcement: 'garden-notes is ready.', duration: Infinity })}
	>rich toast</button
>
<button onclick={() => toaster.custom(content, { announcement: 'custom note is ready.' })}
	>custom toast</button
>
{#if customRenderer}
	<Toasts {toaster}>
		{#snippet children(entry)}
			<article data-custom-renderer>
				{#if typeof entry.message === 'string'}{entry.message}{:else}{@render entry.message(
						entry
					)}{/if}
			</article>
		{/snippet}
	</Toasts>
{:else}
	<Toasts {toaster} />
{/if}
