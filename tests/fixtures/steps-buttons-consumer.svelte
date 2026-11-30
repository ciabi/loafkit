<script lang="ts">
	import Steps from '../../src/lib/components/misc/Steps.svelte';
	let currentStep = $state('plan');
</script>

{#snippet plan()}<p>Plan content</p>{/snippet}
{#snippet ready()}<p>Ready content</p>{/snippet}
<Steps
	variant="focused"
	showStepButtons
	bind:currentStep
	aria-label="Preparation steps"
	steps={[
		{ id: 'plan', title: 'Plan', children: plan },
		{ id: 'ready', title: 'Ready', children: ready }
	]}
/>
