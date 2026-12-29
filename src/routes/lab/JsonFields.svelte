<script lang="ts">
	import { Field, Input, Toggle, Card } from '$lib/index.js';
	import type { JsonGroup, JsonValue } from './catalog.js';
	let {
		label,
		description,
		value,
		onChange
	}: {
		label: string;
		description?: string;
		value: JsonGroup;
		onChange: (value: JsonGroup) => void;
	} = $props();

	let raw = $state(false);
	let draft = $state<string>();
	let error = $state('');

	function editRaw(text: string) {
		draft = text;
		const array = Array.isArray(value);
		try {
			const parsed: unknown = JSON.parse(text);
			if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed) !== array) {
				throw new Error();
			}
			error = '';
			onChange(parsed as JsonGroup);
		} catch {
			error = array ? 'enter a valid JSON array.' : 'enter a valid JSON object.';
		}
	}

	function editFields(next: JsonGroup) {
		draft = undefined;
		error = '';
		onChange(next);
	}
</script>

{#snippet fields(group: JsonGroup, update: (next: JsonGroup) => void)}
	{@const array = Array.isArray(group)}
	<div class="json-fields__entries">
		{#each Object.entries(group) as [key, item] (key)}
			{@const name = array ? `item ${Number(key) + 1}` : key || '(empty key)'}
			{@const change = (next: JsonValue) => update(array
				? group.map((entry, index) => index === Number(key) ? next : entry)
				: { ...group, [key]: next })}
			{#if item !== null && typeof item === 'object'}
				<details class="json-fields__nested">
					<summary>{name}</summary>
					{@render fields(item, change)}
				</details>
			{:else if typeof item === 'boolean'}
				<Toggle label={name} fullWidth checked={item} onChange={change} />
			{:else if typeof item === 'number'}
				<Field label={name}>
					<Input class="lab-input" multiline={false} type="number" step="any" value={item} oninput={(event) => {
						const number = event.currentTarget.valueAsNumber;
						if (Number.isFinite(number)) change(number);
					}} />
				</Field>
			{:else if typeof item === 'string'}
				<Field label={name}>
					{#if item.includes('\n')}
						<Input class="lab-input" multiline rows={3} value={item} oninput={(event) => change(event.currentTarget.value)} />
					{:else}
						<Input class="lab-input" multiline={false} value={item} oninput={(event) => change(event.currentTarget.value)} />
					{/if}
				</Field>
			{:else}
				<p class="json-fields__note">{name}: <code>null</code></p>
			{/if}
		{:else}
			<p class="json-fields__note">empty {array ? 'array' : 'object'}. use raw JSON to add values.</p>
		{/each}
	</div>
{/snippet}

<Card variant="ghost" title={label}>
<fieldset class="json-fields">
	{#if description}<p class="json-fields__note">{description}</p>{/if}
	<Toggle label="raw JSON" aria-label={`${label}: raw JSON`} bind:checked={raw} />
	{#if raw}
		<Field label={`${label} JSON`} {error}>
			<Input class="lab-input" multiline rows={6} spellcheck={false} value={draft ?? JSON.stringify(value, null, 2)} oninput={(event) => editRaw(event.currentTarget.value)} />
		</Field>
	{:else}
		{@render fields(value, editFields)}
	{/if}
</fieldset>
</Card>
<style>
	.json-fields, .json-fields__entries {
		display: grid;
		gap: var(--loaf-gap-inline);
		min-inline-size: 0;
		border: none;
	}

</style>
