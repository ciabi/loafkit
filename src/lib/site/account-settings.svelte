<script lang="ts">
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import FieldDescription from '../components/misc/field-description.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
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
		<h2>A room of your own</h2>
		<p>Make a few everyday things feel right.</p>
	</div>
	<Field
		><FieldLabel htmlFor="account-display-name">Display name</FieldLabel><Input
			placeholder=""
			id="account-display-name"
			bind:value={name}
			required
			maxLength={60}
		/><FieldDescription>Shown beside your shared reading lists.</FieldDescription></Field
	>
	<Field
		><FieldLabel>Reading layout</FieldLabel><Switcher ariaLabel="Reading layout"
			>{#each ['Cozy', 'Roomy'] as option (option)}<button
					type="button"
					class:active={density === option}
					aria-pressed={density === option}
					onclick={() => {
						density = option;
						saved = false;
					}}>{option}</button
				>{/each}</Switcher
		></Field
	>
	<Toggle
		title="Weekly reading digest"
		enabled={digest}
		onClick={() => {
			digest = !digest;
			saved = false;
		}}
		full
	/>
	<div class="account-settings__actions">
		<button class="button--primary" type="submit">Save preferences</button><span role="status"
			>{saved ? `Saved for ${name.trim() || 'you'}` : 'Only this example changes'}</span
		>
	</div>
</form>

<style>
	.account-settings {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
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
</style>
