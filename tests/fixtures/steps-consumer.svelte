<script lang="ts">
	import Steps from '../../src/lib/components/misc/Steps.svelte';
	let current = $state('plan');
</script>
{#snippet plan()}<input aria-label="Plan" />{/snippet}
{#snippet ready()}<p>Ready</p>{/snippet}
<Steps variant="focused" currentStep={current} steps={[
	{ id: 'plan', title: 'Plan', children: plan }, { id: 'ready', title: 'Ready', children: ready }
]} />
<button onclick={() => current = current === 'plan' ? 'ready' : 'plan'}>Change step</button>
