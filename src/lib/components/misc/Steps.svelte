<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import Card from './Card.svelte';
	export interface Step {
		id: string;
		title: string;
		children: Snippet;
		completed?: boolean;
		disabled?: boolean;
	}
	interface Props extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
		steps: Step[];
		currentStep?: string;
		variant?: 'focused' | 'list' | 'horizontal';
		showStepButtons?: boolean;
	}
	let {
		steps,
		currentStep = $bindable(),
		variant = 'list',
		showStepButtons = false,
		class: className = '',
		...rest
	}: Props = $props();
	const activeId = $derived(
		currentStep && steps.some((step) => step.id === currentStep) ? currentStep : steps[0]?.id
	);
</script>

<ol {...rest} class="steps steps--{variant} {className}">
	{#each steps as step, index (step.id)}
		<li
			class="steps__item"
			hidden={variant === 'focused' && step.id !== activeId}
			aria-current={step.id === activeId ? 'step' : undefined}
		>
			<div class="steps__marker" aria-hidden="true" >{index + 1}</div>
			<div class="steps__body">
				{#if variant === 'focused' && showStepButtons && step.id === activeId}
					<nav class="steps__buttons" aria-label="Choose a step">
						{#each steps as choice, choiceIndex (choice.id)}
							<button
								type="button"
								class:active={choice.id === activeId}
								class:loaf-active={choice.id === activeId}
								class:loaf-disabled={choice.disabled}
								aria-current={choice.id === activeId ? 'step' : undefined}
								disabled={choice.disabled}
								onclick={() => (currentStep = choice.id)}
								>{choiceIndex + 1}. {choice.title}</button
							>
						{/each}
					</nav>
				{/if}
			
				<Card variant={variant === 'list' ? 'ghost' : 'flat'}>
					
					{#if step.title}<h3>{step.title}</h3>{/if}

					{#if variant === 'focused' && showStepButtons=== false}<strong class="loaf-subtext steps__position">
							Step {index + 1} of {steps.length}
						</strong>{/if}
					{@render step.children()}

				</Card>
			</div>
		</li>
	{/each}
</ol>

<style>
	.steps {
		list-style: none;
		padding: 0;
		margin: 0;
		min-width: 0;
		display: grid;
	}
	.steps__item {
		position: relative;
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		column-gap: var(--loaf-spacing-xs);
		padding-bottom: var(--loaf-spacing-lg);
	}
	.steps__item[hidden] {
		display: none;
	}

	h3 {
		padding-bottom: var(--loaf-spacing-xs);
		margin-bottom: var(--loaf-spacing-sm);
		border-bottom: var(--loaf-border-width) solid var(--loaf-border-color);
	}
	.steps__item:not(:last-child)::before {
		content: '';
		position: absolute;
		left: 1.35rem;
		top: 2.5rem;
		bottom: 0;
		width: var(--loaf-border-width-strong);
		background: var(--loaf-text);
		opacity: 0.18;
	}
	.steps__marker {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--loaf-radius-circle);
		display: grid;
		place-items: center;
		background: var(--loaf-surface-secondary);
		font-weight: var(--loaf-font-weight-bold);
		font-size: var(--loaf-font-size-xl);
	}

	.steps__marker.hidden {
		display: none;
	}

	.steps__item:has(.steps__marker.hidden):not(.steps__item[hidden]) {
		display: flex;
	}
	.steps__item[aria-current='step'] .steps__marker {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));

	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.steps__item[aria-current='step'] .steps__marker { color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1)); }
	}
	.steps__body {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.steps__buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}
	.steps__buttons button {
		white-space: nowrap;
		font-size: var(--loaf-font-size-xs);
	}
	.steps__buttons .active {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent, var(--loaf-text));
	}
	@supports (color: oklch(from white clamp(0, sign(0.7 - l), 1) 0 0 / 1)) {
		.steps__buttons .active {
			color: var(--loaf-text-on-accent, oklch(from var(--loaf-accent) clamp(0, sign(0.7 - l), 1) 0 0 / 1));
		}
	}

	.steps--focused .steps__item::before,
	.steps--horizontal .steps__item::before {
		display: none;
	}
	.steps--horizontal {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: var(--loaf-spacing-lg);
	}
	.steps--horizontal .steps__item {
		display: flex;
		flex-direction: column;
		gap: var(--loaf-spacing-sm);
		padding: 0;
	}

</style>
