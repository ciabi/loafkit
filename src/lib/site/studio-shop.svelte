<script lang="ts">
	import './examples.css';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Tags from '../components/misc/Tags.svelte';
	import DialogContainer from '../components/dialog/DialogContainer.svelte';
	import Card from '../components/misc/Card.svelte';
	let billing = $state('Monthly');
	let plan = $state('');
	let quantity = $state(1);
	let cart = $state(0);
	let checkout = $state(false);
	let close = $state<() => void>(() => {});
	let status = $state('Illustrative prices. No purchases or charges.');
	const price = $derived(billing === 'Monthly' ? 12 : 9);
</script>

<section class="workflow" aria-label="Studio pricing and shop demo">
	<div class="workflow__heading">
		<div>
			<h2>Your next side project</h2>
			<p class="workflow__meta">Sample studio plans and a small shop.</p>
		</div>
		<Tags tags={[{ name: 'Simulated checkout' }]} />
	</div>
	<Switcher ariaLabel="Billing period"
		>{#each ['Monthly', 'Yearly'] as period (period)}<button
				class:active={billing === period}
				aria-pressed={billing === period}
				onclick={() => {
					billing = period;
					plan = '';
				}}>{period}</button
			>{/each}</Switcher
	>
	<div class="workflow__grid">
		<Card variant={plan === 'Personal' ? 'bordered' : 'ghost'} class="shop__plan-card"
			><div class="shop__plan">
				<h3>Personal</h3>
				<strong class="shop__price">$0</strong>
				<p class="workflow__meta">A place to start. Free to use.</p>
				<ul>
					<li>One project</li>
					<li>Personal notes</li>
				</ul>
				<button
					aria-label="Choose Personal"
					aria-pressed={plan === 'Personal'}
					onclick={() => {
						plan = 'Personal';
						status = 'Personal plan selected locally.';
					}}>{plan === 'Personal' ? 'Personal selected' : 'Choose Personal'}</button
				>
			</div></Card
		>
		<Card variant={plan === 'Studio' ? 'bordered' : 'elevated'} class="shop__plan-card"
			><div class="shop__plan">
				<h3>Studio</h3>
				<strong class="shop__price">${price}<small> / month</small></strong>
				<p>
					{billing === 'Yearly' ? '$108 billed yearly.' : '$12 billed monthly.'}
				</p>
				<ul>
					<li>Shared projects</li>
					<li>Team notes and export</li>
				</ul>
				<button
					aria-label="Choose Studio"
					class="button--primary"
					aria-pressed={plan === 'Studio'}
					onclick={() => {
						plan = 'Studio';
						status = `Studio selected: ${billing.toLowerCase()} billing.`;
					}}>{plan === 'Studio' ? 'Studio selected' : 'Choose Studio'}</button
				>
			</div></Card
		>
	</div>
	<div class="workflow__item">
		<div class="workflow__row">
			<div>
				<h3>Dot-grid notebook</h3>
				<p class="workflow__meta">$8 each · paper for the ideas between tabs</p>
			</div>
			<div class="workflow__actions">
				<button
					aria-label="Decrease notebook quantity"
					disabled={quantity === 1}
					onclick={() => quantity--}>−</button
				><span aria-live="polite">{quantity}</span><button
					aria-label="Increase notebook quantity"
					disabled={quantity === 5}
					onclick={() => quantity++}>+</button
				><button
					onclick={() => {
						cart += quantity;
						status = `${cart} notebooks in your demo basket.`;
					}}>Add to basket</button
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
				}}>Clear basket</button
			><button disabled={!cart} onclick={() => (checkout = true)}>Review order</button>
		</div>
	</div>
	<p class="workflow__status" role="status">{status}</p>
</section>
{#if checkout}<DialogContainer
		id="shop-checkout"
		labelledBy="shop-checkout-title"
		bind:close
		onClose={() => (checkout = false)}
		><div class="dialog-body shop__dialog">
			<h2 id="shop-checkout-title">Review demo order</h2>
			<p>{cart} dot-grid notebooks · ${cart * 8}</p>
			<p>This is a local simulation. No payment details are collected.</p>
			<div class="workflow__actions">
				<button onclick={close}>Back</button><button
					class="button--primary"
					onclick={() => {
						status = `Demo order confirmed for ${cart} notebooks. Nothing was charged.`;
						cart = 0;
						close();
					}}>Confirm demo order</button
				>
			</div>
		</div></DialogContainer
	>{/if}

<style>
	.shop__plan {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.625rem;
		min-height: 100%;
	}
	.shop__plan ul {
		padding-left: 1.25rem;
		margin: 0 0 0.25rem;
		line-height: 1.6;
	}
	.shop__plan button {
		margin-top: auto;
	}
	:global(.shop__plan-card > .card-content) {
		height: 100%;
	}
	:global(.shop__plan-card) {
		height: 100%;
	}
	.shop__price {
		font-size: 2rem;
	}
	.shop__price small {
		font-size: 0.85rem;
		font-weight: 400;
	}
	.shop__dialog {
		width: min(28rem, calc(100vw - 2rem));
		gap: 1rem;
		max-height: 85dvh;
		overflow: auto;
	}
</style>
