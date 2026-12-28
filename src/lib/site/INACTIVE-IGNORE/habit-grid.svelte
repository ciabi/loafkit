<script lang="ts">
	import '../examples/examples.css';
	import Checklist from '../../components/inputs-and-buttons/Checklist.svelte';
	let { compact = false }: { compact?: boolean } = $props();
	const habits = [
		{ id: 'walk', label: 'walk outside', description: '20 minutes away from a screen' },
		{ id: 'water', label: 'drink water', description: 'a glass before the next meeting' },
		{ id: 'practice', label: 'practice something', description: '10 minutes of deliberate practice' },
		{ id: 'close-day', label: 'close the day', description: 'write one thing that went well' }
	];
	let completedHabits = $state(['walk']);
	const completed = $derived(completedHabits.length);
</script>

<section class="workflow habits" class:habits--compact={compact} aria-label="daily habits">
	<div class="workflow__heading">
		
		<span>{completed} / {habits.length}</span>
	</div>
	<progress value={completed} max={habits.length} aria-label="habits completed"></progress>
	<div class="habits">
		<Checklist legend="today's habits" items={habits} bind:value={completedHabits} />
	</div>
	<p class="workflow__status" role="status">
		{completed === habits.length
			? `all ${completed} habits done!`
			: `${completed} ${completed === 1 ? 'habit' : 'habits'} completed today.`}
	</p>
</section>

<style>
	.habits {
		min-width: 0;
	}
	.habits--compact :global(.checklist__description) {
		display: none;
	}
</style>
