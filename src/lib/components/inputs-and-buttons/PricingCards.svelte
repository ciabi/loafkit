<script lang="ts">
	import type { Snippet } from 'svelte';
	import CheckCircleIcon from '../icons/checkmark-circle-02.svelte';
	import Card from '../misc/Card.svelte';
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
					{#each plan.features as feature (feature.name)}
						<li>
							<span class="plan-card__feature-name">
								<span class="plan-card__feature-icon" aria-hidden="true"><CheckCircleIcon /></span>
								{feature.name}
							</span>
							{#if feature.description}
								<p class="loaf-subtext">{feature.description}</p>
							{/if}
							<hr class="loaf-full" />
						</li>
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--loaf-gap-group);
  width: 100%;
}

.plans > :global(.plan-card) {
  display: flex;
  flex-direction: column;
  width: auto; 
  min-width: 0; 
}

.plans > :global(.plan-card > div) {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.plan-card__body {
  display: flex;
  flex-direction: column;
  flex: 1;
}

	.plans > .plan-card__body {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

    .plan-card__actions {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        gap: var(--loaf-gap-inline);
        align-items: stretch; 
        text-align: center;
        margin-top: auto; 
        width: 100%; 
    }

	.plan-card__actions :global(button),
	.plan-card__actions :global(a) { 
		flex: 1;         
		min-width: 100px; 
        width: 100%;     
	}
    
    .plan-card__features > li {
        display: flex;
        flex-direction: column;
        gap: var(--loaf-spacing-xs);
    }

	ul.plan-card__features {
		padding-inline-start: 0;
	} 

    .plan-card__feature-name {
        display: inline-flex;
        align-items: center;
        gap: var(--loaf-gap-inline);
    }

    .plan-card__feature-icon {
        display: inline-flex;
        flex: 0 0 auto;
        width: var(--loaf-icon-size-inline);
        height: var(--loaf-icon-size-inline);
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
        font-size: var(--loaf-font-size-3xl);
    }
</style>
