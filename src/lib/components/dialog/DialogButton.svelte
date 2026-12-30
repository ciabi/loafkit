<script lang="ts">
	/**
	 * DialogButton - Individual button component for dialogs
	 *
	 * Renders a single button within a dialog with support for:
	 * - Main button styling (primary action)
	 * - Color variants (e.g., red for destructive actions)
	 * - Timeout functionality with countdown
	 * - Link buttons (renders as <a> instead of <button>)
	 *
	 * Features:
	 * - Automatic timeout countdown display
	 * - Disabled state during timeout
	 * - Main button highlighting
	 * - Color-coded variants
	 * - Link support for external actions
	 *
	 * Props:
	 * - button: DialogButton - Button configuration object
	 * - closeFunc: () => void - Function to close the parent dialog
	 */

	import type { DialogButton as DialogButtonDefinition } from '../../types/dialog.js';

	// Props
	let { button, closeFunc, active = true }: { button: DialogButtonDefinition; closeFunc: () => void; active?: boolean } = $props();

	// State for timeout functionality
	let disabled = $derived(!!button.timeout && button.timeout > 0);
	let seconds = $state(0);
	let pending = $state(false);
	const isDisabled = $derived(disabled || pending);

	// Handle button timeout countdown
	$effect(() => {
		const timeout = button.timeout;
		if (!active || !timeout) {
			disabled = !!timeout && timeout > 0;
			seconds = 0;
			return;
		}

		const deadline = Date.now() + timeout;
		let timer: ReturnType<typeof setTimeout>;
		const tick = () => {
			const remaining = Math.max(0, deadline - Date.now());
			seconds = Math.ceil(remaining / 1000);
			disabled = remaining > 0;
			if (remaining > 0) timer = setTimeout(tick, Math.min(remaining, remaining % 1000 || 1000));
		};
		tick();
		return () => clearTimeout(timer);
	});

	async function handleLinkClick(event: MouseEvent) {
		if (isDisabled) {
			event.preventDefault();
			return;
		}
		pending = true;
		try {
			const result = button.action?.();
			closeFunc();
			await result;
		} finally {
			pending = false;
		}
	}
</script>

{#if button.href}
	<a
		class="loaf-button link {button.class ?? ''}"
		class:loaf-active={button.main}
		class:loaf-disabled={isDisabled}
		aria-disabled={isDisabled}
		tabindex={isDisabled ? -1 : undefined}
		href={isDisabled ? undefined : button.href}
		style={button.style}
		onclick={handleLinkClick}
	>
		{button.label}{seconds ? ` (${seconds})` : ''}
	</a>
{:else}
	<button
		type="button"
		class="loaf-button {button.color === 'red' ? 'loaf-danger' : ''} {button.class ?? ''}"
		class:loaf-active={button.main}
		class:loaf-disabled={isDisabled}
		style={button.style}
		disabled={isDisabled}
		onclick={async () => {
			if (isDisabled) return;
			pending = true;
			try {
				await button.action?.();
				closeFunc();
			} finally {
				pending = false;
			}
		}}
	>
		{button.label}{seconds ? ` (${seconds})` : ''}
	</button>
{/if}

<style>
	button {
		width: 100%;
	}
</style>
