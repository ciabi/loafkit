<script lang="ts">
	import Field from '../../components/misc/field.svelte';
	import FieldLabel from '../../components/misc/field-label.svelte';
	import FieldDescription from '../../components/misc/field-description.svelte';
	import Input from '../../components/inputs-and-buttons/Input.svelte';
	import Toggle from '../../components/inputs-and-buttons/Toggle.svelte';
	import Switcher from '../../components/inputs-and-buttons/Switcher.svelte';
	let { compact = false }: { compact?: boolean } = $props();
	let name = $state('Wheat Whole');
	let digest = $state(true);
	let density = $state('Roomy');
	let saved = $state(false);
</script>

<form
	class="account-settings"
	oninput={() => (saved = false)}
	onsubmit={(event) => {
		event.preventDefault();
		saved = true;
	}}
>
	<div>
		<h2>a room of your own</h2>
		<p>make your reading space feel like yours.</p>
	</div>
	<Field
		><FieldLabel htmlFor="account-display-name">display name</FieldLabel><Input
			placeholder="wheatwhole"
			id="account-display-name"
			bind:value={name}
			required
			maxLength={60}
		/><FieldDescription>shown beside your shared reading lists.</FieldDescription></Field
	>
	{#if !compact}<div class="account-settings__preferences">
			<h3>reading preferences</h3>
			<Field
				><FieldLabel>reading layout</FieldLabel><Switcher aria-label="reading layout"
					>{#each ['Cozy', 'Roomy'] as option (option)}<button
							type="button"
							class:loaf-active={density === option}
							aria-pressed={density === option}
							onclick={() => {
								density = option;
								saved = false;
							}}>{option}</button
						>{/each}</Switcher
				></Field
			>
			<Toggle
				label="weekly reading digest"
				checked={digest}
				onclick={() => {
					digest = !digest;
					saved = false;
				}}
				fullWidth
			/>
		</div>{/if}
	<div
		class="account-settings__preview"
		class:account-settings__preview--cozy={density === 'Cozy'}
		aria-label="reading preference preview"
	>
		<strong>{name.trim() || 'Your'}'s reading list</strong>
		<p>a place to start <span>8 min</span></p>
		<p>the garden after rain <span>12 min</span></p>
		<small>{digest ? 'Weekly digest on' : 'Weekly digest off'} · {density} layout</small>
	</div>
	<div class="account-settings__actions">
		<button class="loaf-primary" type="submit">save preferences</button><span role="status"
			>{saved ? `saved for ${name.trim() || 'you'}` : 'preferences not saved yet'}</span
		>
	</div>
</form>

<style>
	.account-settings {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		max-width: 42rem;
	}
	h2,
	p {
		margin: 0;
	}
	h2 {
		font-size: 1.5rem;
		line-height: 1.2;
	}
	p {
		margin-top: 0.25rem;
		line-height: 1.6;
	}
	.account-settings__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
	.account-settings__actions span {
		font-size: 0.85rem;
	}
	.account-settings__preferences {
		display: grid;
		gap: 0.75rem;
		border-top: 1px solid var(--loaf-border-color);
		padding-top: 1.25rem;
	}
	.account-settings__preferences h3 {
		margin: 0;
		font-size: 1rem;
	}
	.account-settings__preview {
		padding: 1rem;
		border-radius: var(--loaf-radius-md);
		background: var(--loaf-surface-secondary);
	}
	.account-settings__preview p {
		padding-block: 0.5rem;
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.account-settings__preview--cozy p {
		padding-block: 0;
	}
</style>
