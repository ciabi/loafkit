<script lang="ts">
	/**
	 * dialogcontainer - core dialog wrapper component
	 *
	 * this component provides the foundation for all dialogs in the application.
	 * it handles the native html <dialog> element, manages open/close state,
	 * and provides animation support.
	 *
	 * features:
	 * - native html dialog element for accessibility
	 * - smooth open/close animations
	 * - backdrop click to close (when dismissible)
	 * - bindable close function for parent components
	 *
	 * usage:
	 * ```svelte
	 * <DialogContainer id="my-dialog" dismissible={true} bind:close={closeFunc}>
	 *   <div class="dialog-body">
	 *     dialog content here
	 *   </div>
	 * </DialogContainer>
	 * ```
	 */

	import { onDestroy, tick, untrack, type Snippet } from 'svelte';
	import DialogBackdropClose from './DialogBackdropClose.svelte';

	// Props
	let {
		id,
		open = $bindable(true),
		dismissible = true,
		managed = false,
		onClose,
		class: className = '',
		style,
		'aria-labelledby': ariaLabelledBy,
		'aria-label': ariaLabel,
		close = $bindable(() => {}),
		children
	}: {
		id: string;
		open?: boolean;
		dismissible?: boolean;
		managed?: boolean;
		onClose?: () => void;
		class?: string;
		style?: string;
		'aria-labelledby'?: string;
		'aria-label'?: string;
		close?: () => void;
		children: Snippet;
	} = $props();

	// state
	let dialogParent: HTMLDialogElement;
	let animatedOpen = $state(false);
	let closing = $state(false);
	let closeTimer: ReturnType<typeof setTimeout> | undefined;
	let opening = 0;

	const finishClose = () => {
		if (!closing && !animatedOpen) return;
		clearTimeout(closeTimer);
		closeTimer = undefined;
		opening++;
		open = false;
		animatedOpen = false;
		closing = false;
		onClose?.();
	};

	const closeDialog = () => {
		if (dialogParent?.open && !closing) {
			opening++;
			closing = true;
			animatedOpen = false;
			// Reflect intent immediately; native close waits for the exit animation.
			open = false;
			closeTimer = setTimeout(() => {
				dialogParent.close();
				finishClose();
			}, 150);
		}
	};

	const showDialog = () => {
		if (dialogParent.open && !closing) return;
		clearTimeout(closeTimer);
		closeTimer = undefined;
		const attempt = ++opening;
		// Restart native focus handling when reopening during the exit animation.
		if (closing) dialogParent.close();
		closing = false;
		dialogParent.showModal();
		tick().then(() => {
			if (attempt === opening && open && dialogParent.open) animatedOpen = true;
		});
	};

	// Update the bindable close function
	$effect(() => {
		close = closeDialog;
	});

	// Track desired state only, not the animation state changed by these functions.
	$effect(() => {
		const desiredOpen = open;
		if (dialogParent) untrack(() => desiredOpen ? showDialog() : closeDialog());
	});

	onDestroy(() => {
		opening++;
		clearTimeout(closeTimer);
		if (dialogParent?.open) dialogParent.close();
	});
</script>

<dialog
	id="dialog-{id}"
	bind:this={dialogParent}
	class="dialog-container {className}"
	class:managed
	class:closing
	class:open={animatedOpen}
	{style}
	aria-labelledby={ariaLabelledBy}
	aria-label={ariaLabel}
	onclose={() => {
		if (dialogParent && !dialogParent.open) finishClose();
	}}
	oncancel={(event) => {
		event.preventDefault();
		if (dismissible) closeDialog();
	}}
>
	{@render children()}
	<DialogBackdropClose closeFunc={dismissible ? closeDialog : () => {}} />
</dialog>

<style>
	dialog:not([open]) {
		display: none;
	}

	dialog {
		display: flex;
		color: var(--loaf-text);
		flex-direction: column;
		justify-content: center;
		align-items: center;
		background: none;

		max-height: 100%;
		max-width: 100%;
		height: 100%;
		width: 100%;
		margin: 0;
		padding: 0;
		border: none;
		pointer-events: all;

		inset-inline-start: 0;
		inset-inline-end: 0;
	}

	dialog:modal {
		inset-block-start: 0;
		inset-block-end: 0;

	}

	dialog:modal::backdrop {
		background: var(--loaf-dialog-backdrop);
		backdrop-filter: blur(var(--loaf-blur-sm));
		/* Set default opacity to 0 and add smooth transition */
		opacity: 0;
		transition: opacity var(--loaf-duration-press) ease;
	}

	/* Fade in backdrop when dialog is open */
	dialog.open:modal::backdrop {
		opacity: 1;
	}

	/* Fade out backdrop during close animation */
	dialog.closing:modal::backdrop {
		opacity: 0;
		transition: opacity var(--loaf-duration-hover) ease;
	}

	dialog.managed:modal::backdrop {
		display: none;
	}

	dialog :global(.dialog-body) {
		display: flex;
		flex-direction: column;
		align-items: center;

		background: var(--loaf-popup-bg);
		box-shadow: 0 0 0 0.125rem var(--loaf-popup-stroke) inset;
		border-radius: var(--loaf-overlay-radius);

		filter: drop-shadow(0 0 2.5rem var(--loaf-surface-secondary));

		padding: var(--loaf-popup-padding);

		position: relative;
		min-height: 0;
		box-sizing: border-box;
		will-change: transform, opacity, filter;
	}

	dialog.open :global(.dialog-body) {
			animation: modal-in var(--loaf-duration-glide) ;
			animation-delay: 0.06s;
		animation-fill-mode: backwards;
	}

	dialog.closing :global(.dialog-body) {
		animation: modal-out var(--loaf-duration-exit);
		opacity: 0;
	}

	@media screen and (max-width: 37.5rem) {
		dialog {
			justify-content: flex-end;
		}

		dialog.open :global(.dialog-body) {
			animation: modal-in-mobile 0.4s;
						width: 100%;

		}

		dialog :global(.dialog-body) {
			box-sizing: border-box;
			max-width: calc(100vw - 2rem);
			margin-bottom: var(--loaf-spacing-md) !important;
			box-shadow: 0 0 0 0.125rem var(--loaf-popup-stroke) inset;
		}
	}

	@keyframes modal-in {
		from {
			transform: scale(0.8);
			opacity: 0;
		}
		35% {
			opacity: 1;
		}
		50% {
			transform: scale(1.01);
		}
		100% {
			transform: scale(1);
		}
	}

	@keyframes modal-out {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
			transform: scale(0.9);
			visibility: hidden;
		}
	}

	@keyframes modal-in-mobile {
		0% {
			transform: translateY(0);
			opacity: 0;
		}
		1% {
			transform: translateY(12.5rem);
		}
		35% {
			opacity: 1;
		}
		50% {
			transform: translateY(-0.3125rem);
		}
		100% {
			transform: translateY(0rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog.open :global(.dialog-body),
		dialog.closing :global(.dialog-body) {
			animation: none;
		}
	}
</style>
