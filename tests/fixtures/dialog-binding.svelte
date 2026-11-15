<script lang="ts">
	import SmallDialogView from '../../src/lib/components/dialog/SmallDialog.svelte';
	import PickerDialogView from '../../src/lib/components/dialog/PickerDialog.svelte';
	import DialogContainer from '../../src/lib/components/dialog/DialogContainer.svelte';
	let { kind, onClose, dismissible = true }: { kind: 'small' | 'picker' | 'container'; onClose?: () => void; dismissible?: boolean } = $props();
	let open = $state(false);
	let close = $state(() => {});
	const buttons = [{ label: 'Wait', timeout: 2000 }, { label: 'Done' }];
</script>

<button onclick={() => open = true}>Open</button>
<button onclick={() => open = false}>Parent close</button>
<button onclick={() => close()}>Bound close</button>
<output>{String(open)}</output>
{#if kind === 'small'}
	<SmallDialogView id="binding" bind:open bind:close {buttons} {onClose} {dismissible}>
		<input aria-label="Draft" />
	</SmallDialogView>
{:else if kind === 'picker'}
	<PickerDialogView id="binding" bind:open bind:close {buttons} {onClose} {dismissible} items={[{ label: 'Shelf' }]}>
		<input aria-label="Draft" />
	</PickerDialogView>
{:else}
	<DialogContainer id="binding" bind:open bind:close {onClose} {dismissible}>
		<div class="dialog-body"><input aria-label="Draft" /></div>
	</DialogContainer>
{/if}
