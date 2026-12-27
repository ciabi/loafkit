<script lang="ts">
	import { onMount, tick, type Snippet } from 'svelte';
	import { flip } from 'svelte/animate';
	import CheckmarkCircleIcon from '../icons/checkmark-circle-02.svelte';
	import CancelCircleIcon from '../icons/cancel-circle.svelte';
	import LoadingIcon from '../icons/loading-03.svelte';
	import type { ToastController, ToastEntry, ToastPosition } from '../../state/toasts.js';
	let {
		toaster,
		children,
		class: className = '',
		style
	}: {
		toaster: ToastController;
		children?: Snippet<[ToastEntry]>;
		class?: string;
		style?: string;
	} = $props();
	const entries = $derived(toaster.entries);
	const settings = $derived(toaster.settings);
	const positions: ToastPosition[] = [
		'top-left',
		'top-center',
		'top-right',
		'bottom-left',
		'bottom-center',
		'bottom-right'
	];
	const announcementRegions = [
		{ role: 'status', live: 'polite' },
		{ role: 'alert', live: 'assertive' },
		{ role: 'status', live: 'assertive' },
		{ role: 'alert', live: 'polite' }
	] as const;
	let reduced = $state(false);
	let announced = $state<ToastEntry[]>([]);
	const seen: Record<string, ToastEntry> = Object.create(null);
	$effect(() => {
		const changed = $entries.filter((entry) => {
			const previous = seen[entry.id];
			return (
				entry.visible &&
				(!previous ||
					previous.message !== entry.message ||
					previous.announcement !== entry.announcement ||
					previous.type !== entry.type)
			);
		});
		for (const entry of $entries) seen[entry.id] = entry;
		for (const id of Object.keys(seen)) if (!$entries.some((entry) => entry.id === id)) delete seen[id];
		if (changed.length) {
			announced = [];
			void tick().then(
				() =>
					(announced = changed.filter((entry) =>
						$entries.some((current) => current.id === entry.id && current.visible)
					))
			);
		}
	});
	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => (reduced = media.matches);
		update();
		media.addEventListener('change', update);
		return () => {
			media.removeEventListener('change', update);
			toaster.resume('hover');
			toaster.resume('focus');
		};
	});
</script>

<!-- Stable live regions announce strings once; rich snippets keep their own live semantics. -->
{#each announcementRegions as region (`${region.role}-${region.live}`)}
	<div class="toasts__announcement" role={region.role} aria-live={region.live} aria-atomic="true">
		{#each announced.filter((entry) => (typeof entry.message === 'string' || entry.announcement !== undefined) && (entry.ariaProps?.role ?? 'status') === region.role && (entry.ariaProps?.['aria-live'] ?? (entry.ariaProps?.role === 'alert' ? 'assertive' : 'polite')) === region.live) as entry (entry.id)}
			<span>{entry.announcement ?? entry.message}</span>
		{/each}
	</div>
{/each}
{#each positions.filter( (position) => $entries.some((entry) => entry.position === position) ) as position (position)}
	<section
		class={`toasts toasts--${position} ${className}`}
		aria-label={`${position} notifications`}
		data-toaster-id={toaster.id}
		style={`--toast-spacing: ${$settings.spacing ?? 8}px; ${style ?? ''}`}
		onmouseenter={() => toaster.pause('hover')}
		onmouseleave={() => toaster.resume('hover')}
		onfocusin={() => toaster.pause('focus')}
		onfocusout={(event) => {
			if (!event.currentTarget.contains(event.relatedTarget as Node)) toaster.resume('focus');
		}}
	>
		{#each ($settings.reverseOrder ? $entries : [...$entries].reverse()).filter((entry) => entry.position === position) as entry (entry.id)}
			<div
				animate:flip={{ duration: reduced ? 0 : 180 }}
				class="toasts__slot"
				data-toast-id={entry.id}
			>
				<div
					class={`toasts__item ${entry.type === 'custom' || children ? 'toasts__item--custom' : ''} ${!entry.visible ? 'toasts__item--exit' : ''} ${entry.class ?? ''}`}
					style={`--toast-exit: ${entry.removeDelay}ms; ${entry.style ?? ''}`}
					inert={!entry.visible}
				>
					{#if children}
						{@render children(entry)}
					{:else}
						{#if entry.icon !== null && (entry.icon || ['success', 'error', 'loading'].includes(entry.type))}
							<span
								class={`toasts__icon ${entry.type === 'loading' && !entry.icon ? 'toasts__icon--loading' : ''} ${!entry.icon && ['success', 'error'].includes(entry.type) ? 'toasts__icon--result' : ''}`}
								aria-hidden="true"
								style={`color: ${entry.iconTheme?.primary ?? (entry.type === 'error' ? 'var(--loaf-error, var(--loaf-text))' : 'var(--loaf-success, var(--loaf-text))')}; background: ${entry.iconTheme?.secondary ?? 'transparent'}`}
							>
								{#if typeof entry.icon === 'function'}
									{@render entry.icon(entry)}
								{:else if entry.icon !== undefined}
									{entry.icon}
								{:else if entry.type === 'success'}
									<CheckmarkCircleIcon width="1.25rem" height="1.25rem" />
								{:else if entry.type === 'error'}
									<CancelCircleIcon width="1.25rem" height="1.25rem" />
								{:else if entry.type === 'loading'}
									<LoadingIcon width="1.25rem" height="1.25rem" />
								{/if}
							</span>
						{/if}
						<div
							class="toasts__content"
							role={typeof entry.message === 'string' || entry.announcement !== undefined
								? undefined
								: (entry.ariaProps?.role ?? 'status')}
							aria-live={typeof entry.message === 'string' || entry.announcement !== undefined
								? undefined
								: (entry.ariaProps?.['aria-live'] ?? 'polite')}
						>
							{#if typeof entry.message === 'string'}<p>
									{entry.message}
								</p>{:else}{@render entry.message(entry)}{/if}
						</div>
					{/if}
					{#if entry.dismissible}
						<button
							type="button"
							aria-label={typeof entry.message === 'string'
								? `dismiss: ${entry.message}`
								: 'dismiss notification'}
							onclick={entry.dismiss}>dismiss</button
						>
					{/if}
				</div>
			</div>
		{/each}
	</section>
{/each}

<style>
	.toasts {
		position: fixed;
		z-index: var(--loaf-z-toast);
		box-sizing: border-box;
		padding: var(--loaf-spacing-sm);
		width: min(25.5rem, calc(100vw - 0.5rem));
		max-height: calc(100dvh - 0.5rem);
		overflow: visible;
		pointer-events: none;
		display: flex;
		flex-direction: column;
		gap: var(--toast-spacing);
	}
	.toasts--top-left,
	.toasts--top-center,
	.toasts--top-right {
		top: max(0.25rem, env(safe-area-inset-top));
		--toast-enter-offset: -10rem;
			--toast-exit-lift: var(--loaf-spacing-xs);
			--toast-exit-offset: calc(-1 * var(--loaf-spacing-md));
	}
	.toasts--bottom-left,
	.toasts--bottom-center,
	.toasts--bottom-right {
		bottom: max(0.25rem, env(safe-area-inset-bottom));
		--toast-enter-offset: var(--loaf-enter-distance);
		--toast-exit-lift: calc(-1 * var(--loaf-spacing-xs));
		--toast-exit-offset: var(--loaf-spacing-md);
	}
	.toasts--top-left,
	.toasts--bottom-left {
		left: max(0.25rem, env(safe-area-inset-left));
		align-items: flex-start;
	}
	.toasts--top-right,
	.toasts--bottom-right {
		right: max(0.25rem, env(safe-area-inset-right));
		align-items: flex-end;
	}
	.toasts--top-center,
	.toasts--bottom-center {
		left: 50%;
		translate: -50% 0;
		align-items: center;
	}
	.toasts__slot {
		width: fit-content;
		max-width: 100%;
	}
	.toasts__item {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--loaf-spacing-sm);
		min-height: 3.25rem;
		box-sizing: border-box;
		padding: var(--loaf-spacing-sm) var(--loaf-spacing-lg);
		border-radius: var(--loaf-panel-radius);
		background: var(--loaf-surface-secondary);
		color: var(--loaf-text);
		border: var(--loaf-border-width) solid var(--loaf-border-color);
		box-shadow: var(--loaf-shadow-md);
		pointer-events: auto;
		animation: toast-enter var(--loaf-duration-glide) var(--loaf-ease-fluid) both;
	}
	.toasts__item--custom {
		min-height: 0;
		padding: 0;
		border: 0;
		background: none;
		box-shadow: none;
	}
	.toasts__item--exit {
		animation: toast-exit var(--toast-exit) var(--loaf-ease-out) both;
		pointer-events: none;
	}
	.toasts__content {
		min-width: 0;
		text-align: left;
		overflow-wrap: anywhere;
	}
	.toasts__content p {
		margin: 0;
			line-height: var(--loaf-line-height-compact);
	}
	.toasts__item button {
		flex-shrink: 0;
	}
	.toasts__icon {
		display: flex;
		flex-shrink: 0;
		border-radius: var(--loaf-radius-circle);
		line-height: 1;
	}
	.toasts__icon--loading {
		animation: toast-spin var(--loaf-duration-settle) var(--loaf-ease-linear) infinite;
	}
	.toasts__icon--result {
		animation: toast-result var(--loaf-duration-exit) var(--loaf-ease-out) both;
	}
	.toasts__announcement {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	@keyframes toast-enter {
		from {
			opacity: 0.25;
			transform: translateY(var(--toast-enter-offset, 1.75rem)) scale(0.30);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes toast-exit {
		0% {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
		30% {
			opacity: 1;
			transform: translateY(var(--toast-exit-lift, -1rem)) scale(1.025);
		}
		100% {
			opacity: 0;
			transform: translateY(var(--toast-exit-offset, 1.5rem)) scale(0.95);
		}
	}
	@keyframes toast-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes toast-result {
		from {
			opacity: 0;
			transform: scale(0.5);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.toasts__item,
		.toasts__icon--loading,
		.toasts__icon--result {
			animation: none;
		}
		.toasts__item--exit {
			opacity: 0;
		}
	}
</style>
