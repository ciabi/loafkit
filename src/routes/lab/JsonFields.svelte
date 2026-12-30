<script lang="ts">
	import { Field, Input, Toggle, Card } from '$lib/index.js';
	import type { JsonGroup, JsonValue, PropSchema } from './catalog.js';
	import PropField from './PropField.svelte';
	let {
		label,
		description,
		value,
		schema,
		onChange
	}: {
		label: string;
		description?: string;
		value: JsonGroup;
		schema?: PropSchema;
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

	function clearValues(group: JsonGroup): JsonGroup {
		const clear = (entry: JsonValue) => entry !== null && typeof entry === 'object' ? clearValues(entry) : null;
		return Array.isArray(group) ? group.map(clear) : Object.fromEntries(
			Object.entries(group).map(([key, entry]) => [key, clear(entry)])
		);
	}
</script>

{#snippet fields(group: JsonGroup, spec: PropSchema | undefined, update: (next: JsonGroup) => void)}
	{@const array = Array.isArray(group)}
	{@const keys = array ? Object.keys(group) : [...new Set([...Object.keys(spec?.fields ?? {}), ...Object.keys(group)])]}
	<div class="json-fields__entries">
		{#each keys as key (key)}
			{@const name = array ? `item ${Number(key) + 1}` : key || '(empty key)'}
			{@const item = array ? group[Number(key)] : Object.hasOwn(group, key) ? group[key] : undefined}
			{@const child = array ? spec?.item : spec?.fields?.[key]}
			{@const change = (next: JsonValue | undefined) => {
				const replacement = next ?? null;
				update(array
					? group.map((entry, index) => index === Number(key) ? replacement : entry)
					: { ...group, [key]: replacement });
			}}
			{#if (item !== null && typeof item === 'object') || (item === undefined && (child?.kind === 'object' || child?.kind === 'array'))}
				<details class="json-fields__nested">
					<summary>{name}</summary>
					{@render fields((item as JsonGroup | undefined) ?? (child?.kind === 'array' ? [] : {}), child, change)}
				</details>
			{:else}
				<PropField label={name} schema={child} value={item} allowUnset={false} onChange={change} />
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
	{#if Object.keys(value).length}
		<button type="button" class="loaf-button transparent json-fields__clear" aria-label={`clear values in ${label}`} onclick={() => editFields(clearValues(value))}>clear values</button>
	{/if}
	{#if raw}
		<Field label={`${label} JSON`} {error}>
			<Input class="lab-input" multiline rows={6} spellcheck={false} value={draft ?? JSON.stringify(value, null, 2)} oninput={(event) => editRaw(event.currentTarget.value)} />
		</Field>
	{:else}
		{@render fields(value, schema, editFields)}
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

	.json-fields__clear { justify-self: start; }
</style>
