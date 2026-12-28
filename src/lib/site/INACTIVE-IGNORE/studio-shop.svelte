<script lang="ts">
	import '../examples/examples.css';
	import Switcher from '../../components/inputs-and-buttons/Switcher.svelte';
	import PricingCards from '../../components/inputs-and-buttons/PricingCards.svelte';
	import DialogContainer from '../../components/dialog/DialogContainer.svelte';
	let { compact = false }: { compact?: boolean } = $props();
	let continued = $state(false);
	let billing = $state('Monthly');
	let plan = $state('Studio');
	let quantity = $state(1);
	let cart = $state(0);
	let checkout = $state(false);
	let close = $state<() => void>(() => {});
	let status = $state('Illustrative prices. No purchases or charges.');
	const price = $derived(billing === 'Monthly' ? 15 : 12);
	function selectPlan(name: string) {
		plan = name;
		continued = false;
		status = `${name} selected${name === 'Studio' ? `: ${billing.toLowerCase()} billing` : ' locally'}.`;
	}
	function choosePersonal(event: MouseEvent) {
		event.stopPropagation();
		selectPlan('Personal');
	}
	function chooseStudio(event: MouseEvent) {
		event.stopPropagation();
		selectPlan('Studio');
	}
</script>

{#snippet personalAction()}
	<button aria-label="choose personal" aria-pressed={plan === 'Personal'} onclick={choosePersonal}>
		{plan === 'Personal' ? 'Personal selected' : 'Choose Personal'}
	</button>
{/snippet}
{#snippet studioAction()}
	<button aria-label="choose studio" aria-pressed={plan === 'Studio'} onclick={chooseStudio}>
		{plan === 'Studio' ? 'Studio selected' : 'Choose Studio'}
	</button>
{/snippet}

<section class="workflow" aria-label="studio pricing and shop demo">
	<div class="workflow__heading">
		<div>
			<h2>pay for what you use</h2>
			<p class="workflow__meta">choose your workspace. change plans whenever you need.</p>
		</div>
	</div>
	<Switcher aria-label="billing period"
		>{#each ['Monthly', 'Yearly'] as period (period)}<button
				class:loaf-active={billing === period}
				aria-pressed={billing === period}
				onclick={() => {
					billing = period;
					continued = false;
				}}>{period}</button
			>{/each}</Switcher
	>
	<div
		class="workflow__grid"
		class:shop__personal-selected={plan === 'Personal'}
		class:shop__studio-selected={plan === 'Studio'}
	>
		<PricingCards
			plans={[
				{
					id: 'personal',
					name: 'personal',
					description: 'for small teams',
					price: '$0',
					billing: '(up to 10 users)',
					features: [{ name: '10 databases' }, { name: 'unlimited entities' }, { name: 'collaborative docs' }, { name: 'formulas, automations, integrations' }],
					actions: personalAction
				},
				{
					id: 'studio',
					name: 'studio',
					description: 'for knowledgable teams looking to connect all things work',
					price: `$${price}`,
					billing: billing === 'Monthly' ? '/ month, per user' : '/ month, per user, billed yearly',
					features: [{ name: 'unlimited databases' }, { name: 'ai' }, { name: 'charts' }, { name: 'whiteboards' }, { name: 'priority support' }],
					actions: studioAction
				}
			]}
		/>
	</div>
	<div class="shop__next workflow__row">
		<p>
			{plan} · {plan === 'Personal'
				? 'Free'
				: billing === 'Monthly'
					? '$12 / month'
					: '$108 / year'}
		</p>
		<button
			class="loaf-primary"
			disabled={continued}
			onclick={() => {
				continued = true;
				status = `${plan} workspace ready to preview. No subscription was created.`;
			}}>{continued ? 'Workspace ready' : `Continue with ${plan}`}</button
		>
	</div>
	{#if !compact}<section class="shop__merch" aria-label="notebook shop">
			<h3>from the studio desk</h3>
			<p class="workflow__meta">
				prefer paper? pick up a dot-grid notebook. separate from your workspace plan.
			</p>
			<div class="workflow__item">
				<div class="workflow__row">
					<div>
						<h3>dot-grid notebook</h3>
						<p class="workflow__meta">$8 each · paper for the ideas between tabs</p>
					</div>
					<div class="workflow__actions">
						<button
							aria-label="decrease notebook quantity"
							disabled={quantity === 1}
							onclick={() => quantity--}>−</button
						><span aria-live="polite">{quantity}</span><button
							aria-label="increase notebook quantity"
							disabled={quantity === 5}
							onclick={() => quantity++}>+</button
						><button
							onclick={() => {
								cart += quantity;
								status = `${cart} notebooks in your demo basket.`;
							}}>add to basket</button
						>
					</div>
				</div>
			</div>
			<div class="workflow__row">
				<span>{cart} items · ${cart * 8}</span>
				<div class="workflow__actions">
					<button
						disabled={!cart}
						onclick={() => {
							cart = 0;
							status = 'Basket emptied.';
						}}>clear basket</button
					><button disabled={!cart} onclick={() => (checkout = true)}>review order</button>
				</div>
			</div>
		</section>{/if}
	<p class="workflow__status" role="status">{status}</p>
</section>
{#if checkout}<DialogContainer
		id="shop-checkout"
		aria-labelledby="shop-checkout-title"
		bind:close
		onClose={() => (checkout = false)}
		><div class="dialog-body shop__dialog">
			<h2 id="shop-checkout-title">review demo order</h2>
			<p>{cart} dot-grid notebooks · ${cart * 8}</p>
			<p>this is a local simulation. no payment details are collected.</p>
			<div class="workflow__actions">
				<button onclick={close}>back</button><button
					class="loaf-primary"
					onclick={() => {
						status = `Demo order confirmed for ${cart} notebooks. Nothing was charged.`;
						cart = 0;
						close();
					}}>confirm demo order</button
				>
			</div>
		</div></DialogContainer
	>{/if}

<style>
	.shop__merch {
		display: grid;
		gap: 0.75rem;
		border-top: 1px solid var(--loaf-border-color);
		margin-top: 1.5rem;
		padding-top: 1.5rem;
	}
	.shop__next {
		padding-top: 0.5rem;
	}
	:global(.shop__personal-selected .plans > .plan-card:first-child),
	:global(.shop__studio-selected .plans > .plan-card:last-child) {
		outline: 2px solid var(--loaf-accent);
		outline-offset: -2px;
	}
	.shop__dialog {
		width: min(28rem, calc(100vw - 2rem));
		gap: 1rem;
		max-height: 85dvh;
		overflow: auto;
	}
</style>
