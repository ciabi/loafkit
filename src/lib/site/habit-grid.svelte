<script lang="ts">
	import './examples.css';
	import Card from '../components/misc/Card.svelte';
	let habits = $state([
		{ name: 'Walk outside', detail: '20 minutes away from a screen', done: true },
		{ name: 'Drink water', detail: 'A glass before the next meeting', done: false },
		{ name: 'Practice something', detail: '10 minutes of deliberate practice', done: false },
		{ name: 'Close the day', detail: 'Write one thing that went well', done: false }
	]);
	const completed = $derived(habits.filter((habit) => habit.done).length);
</script>

<section class="workflow" aria-label="Daily habits">
	<div class="workflow__heading">
		<h2>A little every day</h2>
		<span>{completed} / {habits.length}</span>
	</div>
	<progress value={completed} max={habits.length} aria-label="Habits completed"></progress>
	<div class="workflow__grid">
		{#each habits as habit (habit.name)}<Card variant="ghost"
				><div class="habit">
					<h3>{habit.name}</h3>
					<p class="workflow__meta">{habit.detail}</p>
					<button aria-pressed={habit.done} onclick={() => (habit.done = !habit.done)}
						>{habit.done ? 'Undo' : 'Mark done'}</button
					>
				</div></Card
			>{/each}
	</div>
	<p class="workflow__status" role="status">
		{completed === habits.length
			? 'All four done. Make room for a break.'
			: `${completed} ${completed === 1 ? 'habit' : 'habits'} completed today.`} Local demo.
	</p>
</section>

<style>
	.habit {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}
</style>
