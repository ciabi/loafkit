<script lang="ts">
	/**
	 * DialogButtons - Container for dialog button groups
	 *
	 * Renders a horizontal row of buttons for dialog actions.
	 * Handles the layout and spacing of multiple dialog buttons.
	 *
	 * Features:
	 * - Horizontal button layout with proper spacing
	 * - Scroll support for overflow
	 * - Consistent styling with dialog theme
	 *
	 * Props:
	 * - buttons: DialogButtonType[] - Array of button configurations
	 * - closeFunc: () => void - Function to close the parent dialog
	 */

	import type { DialogButton as DialogButtonType } from '../../types/dialog.js';
	import DialogButton from './DialogButton.svelte';

	// Props
	let { buttons, closeFunc, active = true }: { buttons: DialogButtonType[]; closeFunc: () => void; active?: boolean } = $props();
</script>

<div class="button-group">
	{#each buttons as button (button)}
		<DialogButton {button} {closeFunc} {active} />
	{/each}
</div>

<style>
	.button-group {
		display: flex;
		width: 100%;
		gap: calc(var(--loaf-spacing-md) / 2);
		overflow-x: auto;
		border-radius: var(--loaf-control-radius);
		min-height: 2.5rem;
	}

	.button-group::-webkit-scrollbar {
		height: 0.25rem;
	}

	.button-group::-webkit-scrollbar-track {
		background: transparent;
	}

	.button-group::-webkit-scrollbar-thumb {
		background: var(--loaf-accent-secondary);
		border-radius: var(--loaf-radius-xs);
	}
</style>
