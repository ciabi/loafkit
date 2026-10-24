<script lang="ts">
	import './examples.css';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Tags from '../components/misc/Tags.svelte';
	let recipe = $state('pasta');
	let servings = $state(2);
	let checked = $state<string[]>([]);
	let step = $state(0);
	const recipes = {
		pasta: {
			name: 'Lemon chickpea pasta',
			time: '20 min',
			ingredients: [
				{ name: 'pasta', amount: 100, unit: 'g' },
				{ name: 'cooked chickpeas', amount: 120, unit: 'g' },
				{ name: 'lemon', amount: 0.5, unit: '' }
			],
			steps: [
				'Boil salted water and cook the pasta until tender.',
				'Warm the chickpeas with olive oil and lemon zest.',
				'Toss with the pasta, lemon juice, and a splash of cooking water.'
			]
		},
		oats: {
			name: 'Apple overnight oats',
			time: '10 min + overnight',
			ingredients: [
				{ name: 'rolled oats', amount: 50, unit: 'g' },
				{ name: 'milk of choice', amount: 120, unit: 'ml' },
				{ name: 'apple', amount: 0.5, unit: '' }
			],
			steps: [
				'Mix the oats and milk in a covered jar.',
				'Grate the apple and stir it into the oats.',
				'Refrigerate overnight. Stir before serving.'
			]
		}
	};
	const current = $derived(recipes[recipe as keyof typeof recipes]);
</script>

<section class="workflow" aria-label="Recipe kitchen">
	<div class="workflow__heading">
		<h2>Something good for dinner</h2>
		<Tags tags={[{ name: current.time }]} />
	</div>
	<Selector
		id="recipe-choice"
		title="Recipe"
		ariaLabel="Choose a recipe"
		selected={recipe}
		options={Object.entries(recipes).map(([value, item]) => ({ value, text: item.name }))}
		onSelect={(value) => {
			recipe = value;
			checked = [];
			step = 0;
		}}
	/>
	<div class="workflow__row">
		<h3>Ingredients</h3>
		<Switcher ariaLabel="Servings"
			>{#each [1, 2, 4] as amount (amount)}<button
					aria-pressed={servings === amount}
					class:active={servings === amount}
					onclick={() => (servings = amount)}
					>{amount} {amount === 1 ? 'serving' : 'servings'}</button
				>{/each}</Switcher
		>
	</div>
	<ul class="workflow__list">
		{#each current.ingredients as ingredient (ingredient.name)}<li>
				<label class="recipe__ingredient"
					><input
						type="checkbox"
						checked={checked.includes(ingredient.name)}
						onchange={() =>
							(checked = checked.includes(ingredient.name)
								? checked.filter((name) => name !== ingredient.name)
								: [...checked, ingredient.name])}
					/><span>{ingredient.amount * servings}{ingredient.unit} {ingredient.name}</span></label
				>
			</li>{/each}
	</ul>
	<div class="recipe__step">
		<h3>Step {step + 1} of {current.steps.length}</h3>
		<p>{current.steps[step]}</p>
		<div class="workflow__actions">
			<button disabled={step === 0} onclick={() => step--}>Previous</button><button
				disabled={step === current.steps.length - 1}
				onclick={() => step++}>Next step</button
			>
		</div>
	</div>
	<p class="workflow__status" role="status">
		{checked.length} of {current.ingredients.length} ingredients ready. Local checklist.
	</p>
</section>

<style>
	.recipe__ingredient {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-block: 0.4rem;
	}
	.recipe__ingredient input {
		accent-color: var(--loaf-accent);
		width: 1.25rem;
		height: 1.25rem;
	}
	.recipe__ingredient input:checked + span {
		text-decoration: line-through;
	}
	.recipe__step {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--loaf-border-color);
	}
</style>
