<script lang="ts">
	import '../examples/examples.css';
	import Checklist from '../../components/inputs-and-buttons/Checklist.svelte';
	import Selector from '../../components/inputs-and-buttons/Selector.svelte';
	import Switcher from '../../components/inputs-and-buttons/Switcher.svelte';
	import Steps from '../../components/misc/Steps.svelte';
	import Tags from '../../components/misc/Tags.svelte';
	let { compact = false }: { compact?: boolean } = $props();
	let recipe = $state('oats');
	let servings = $state(2);
	let checked = $state<string[]>([]);
	let step = $state(0);
	const recipes = {
		oats: {
			name: 'apple overnight oats',
			time: '10 min + overnight',
			ingredients: [
				{ name: 'rolled oats', amount: 50, unit: 'g' },
				{ name: 'milk of choice', amount: 120, unit: 'ml' },
				{ name: 'apple', amount: 0.5, unit: '' }
			],
			steps: [
				'mix the oats and milk in a covered jar.',
				'grate the apple and stir it into the oats.',
				'refrigerate overnight. Stir before serving.'
			]
		},
		pasta: {
			name: 'lemon chickpea pasta',
			time: '20 min',
			ingredients: [
				{ name: 'pasta', amount: 100, unit: 'g' },
				{ name: 'cooked chickpeas', amount: 120, unit: 'g' },
				{ name: 'lemon', amount: 0.5, unit: '' }
			],
			steps: [
				'boil salted water and cook the pasta until tender.',
				'warm the chickpeas with olive oil and lemon zest.',
				'toss with the pasta, lemon juice, and a splash of cooking water.'
			]
		},
		
	};
	const current = $derived(recipes[recipe as keyof typeof recipes]);
</script>

{#snippet firstStep()}<p>{current.steps[0]}</p>{/snippet}
{#snippet secondStep()}<p>{current.steps[1]}</p>{/snippet}
{#snippet thirdStep()}<p>{current.steps[2]}</p>{/snippet}

<section class="workflow" aria-label="recipe kitchen">
	<div class="workflow__heading">
		<h2>{current.name}</h2>
		<Tags tags={[{ name: current.time }]} />
	</div>
	<Selector
			id="recipe-choice"
			label="Recipe"
			aria-label="choose a recipe"
			selected={recipe}
			options={Object.entries(recipes).map(([value, item]) => ({ value, label: item.name }))}
			onValueChange={(value) => {
				recipe = value;
				checked = [];
				step = 0;
			}}
		/>
	<div class="recipe__layout" class:recipe__layout--compact={compact}>
		{#if !compact}<div class="recipe__prep">
				<div class="workflow__row">
					<Switcher aria-label="servings"
						>{#each [1, 2, 4] as amount (amount)}<button
								aria-pressed={servings === amount}
								class:loaf-active={servings === amount}
								onclick={() => (servings = amount)}
								>{amount} {amount === 1 ? 'serving' : 'servings'}</button
							>{/each}</Switcher
					>
				</div>
				<Checklist
					legend="Ingredients"
					items={current.ingredients.map((ingredient) => ({
						id: ingredient.name,
						label: `${ingredient.amount * servings}${ingredient.unit} ${ingredient.name}`
					}))}
					bind:value={checked}
				/>
			</div>{/if}
		<div class="recipe__step">
			<Steps
				steps={current.steps.map((_, index) => ({
					id: String(index),
					title: 'instructions',
					children: [firstStep, secondStep, thirdStep][index]
				}))}
				currentStep={String(step)}
				variant="focused"
				aria-label="recipe instructions"
			/>
			<div class="workflow__actions">
				<button class="workflow__secondary" disabled={step === 0} onclick={() => step--}
					>previous</button
				><button
					class="loaf-primary"
					disabled={step === current.steps.length - 1}
					onclick={() => step++}>next step</button
				>
			</div>
		</div>
	</div>
	{#if !compact}<p class="workflow__status" role="status">
			{checked.length} of {current.ingredients.length} ingredients ready.
		</p>{/if}
</section>

<style>
	.recipe__step {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.recipe__layout {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 1.5rem;
		align-items: start;
	}
	.recipe__layout--compact {
		grid-template-columns: 1fr;
		gap: 0.75rem;
	}
	.recipe__prep {
		display: grid;
		gap: 0.75rem;
	}
</style>