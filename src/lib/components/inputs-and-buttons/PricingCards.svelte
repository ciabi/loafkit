<script lang="ts">
	import type { Snippet } from 'svelte';
	import CheckCircleIcon from '@iconify-svelte/hugeicons/checkmark-circle-02';
	import Card from '$components/misc/Card.svelte';
	export interface Feature {
		name: string;
		description?: string;
	}
	export interface PricingPlan {
		id: string;
		name: string;
		description?: string;
		price?: string;
		billing?: string;
		features: Feature[];
		content?: Snippet;
		actions?: Snippet;
	}
	interface Props {
		plans: PricingPlan[];
		class?: string;
		style?: string;
	}
	let { plans, class: className = '', style }: Props = $props();
</script>
<div class="plans {className}" {style}>
	{#each plans as plan (plan.id)}
		<Card
			variant="elevated"
			class="plan-card"
			title={plan.name}
			description={plan.description}
		>
			<div class="plan-card__body">
				{#if plan.price}
					<div class="plan-card__pricing">
						<strong class="price">{plan.price}</strong>
						{#if plan.billing}
							<span>{plan.billing}</span>
						{/if}
                    </div>
				{/if}
				{#if plan.actions}
				<div class="plan-card__actions">
					{@render plan.actions()}
				</div>
			{/if}
				<ul class="plan-card__features">
					{#each plan.features as feature}
						<li>
							<span class="plan-card__feature-name">
								<span class="plan-card__feature-icon" aria-hidden="true"><CheckCircleIcon /></span>
								{feature.name}
							</span>
							{#if feature.description}
								<p class="loaf-subtext">{feature.description}</p>
							{/if}
						</li>
                        <hr class="loaf-full">
					{/each}
				</ul>
				{#if plan.content}
					{@render plan.content()}
				{/if}
			</div>
			
		</Card>
	{/each}
</div>

<style>
    .plans {
        display: flex;
        flex-direction: row;
        gap: 1rem;
		flex-wrap: wrap;
    }

    /* Force the Card's native inner container to flex vertically */
	.plans > :global(.plan-card),
	.plans > :global(.plan-card > div) { 
		display: flex;
		flex-direction: column;
		flex: 1 0 350px;
	}

	/* Force the body container to expand and occupy all remaining space */
	.plans > .plan-card__body {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

    .plan-card__actions {
        display: flex;
        flex-direction: row; /* Layout actions in a row side-by-side */
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: stretch; /* Forces children to stretch to matching heights */
        text-align: center;
        margin-top: auto; 
        width: 100%; /* Ensures the action container takes up the full card width */
    }

	.plan-card__actions :global(button),
	.plan-card__actions :global(a) { /* Added 'a' in case your buttons are component links */
		flex: 1;          /* Forces buttons to divide row space equally */
		min-width: 100px; /* Prevents buttons from crushing too small on narrow screens */
        width: 100%;      /* Tells the element to expand fully */
	}
    
    .plan-card__features > li {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

	ul.plan-card__features {
		padding-inline-start: 0;
	} 

    .plan-card__feature-name {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
    }

    .plan-card__feature-icon {
        display: inline-flex;
        flex: 0 0 auto;
        width: 1em;
        height: 1em;
    }

    .plan-card__feature-icon :global(svg) {
        width: 100%;
        height: 100%;
    }

    .plan-card__features > li > p {
        margin: 0;
    }

    p {
        margin: 0;
    }

    .price { 
        font-size: 2rem;
    }
</style>
