<script lang="ts">
	import { Field, Input, Selector, Toggle } from '$lib/index.js';
	import type { JsonValue, PropSchema } from './catalog.js';

	let { label, schema, value, previewText = false, allowUnset = true, onChange }: {
		label: string;
		schema?: PropSchema;
		value?: JsonValue;
		previewText?: boolean;
		allowUnset?: boolean;
		onChange: (value: JsonValue | undefined) => void;
	} = $props();

	const kind = $derived(previewText ? 'string'
		: schema?.kind ?? (value === null ? 'json' : typeof value));
	const options = $derived(schema?.options ?? (kind === 'boolean' && (schema?.optional || value == null) ? ['true', 'false'] : undefined));
	let error = $state('');
	let draft = $state<string>();

	function editJson(text: string) {
		draft = text;
		try {
			const next: JsonValue = JSON.parse(text);
			error = '';
			onChange(next);
		} catch {
			error = 'enter a valid JSON value.';
		}
	}

	function clear() {
		draft = undefined;
		error = '';
		onChange(undefined);
	}
</script>

{#if kind === 'code'}
	<p><code>{label}</code> · requires preview code</p>
{:else if options}
	<Field {label}>
		<Selector
			selected={value == null ? 'unset' : JSON.stringify(kind === 'boolean' ? String(value) : value)}
			options={[
				...(allowUnset && schema?.optional ? [{ label: 'use component default', value: 'unset' }] : []),
				...options.map((option) => ({ label: option, value: JSON.stringify(option) }))
			]}
			onChange={(next) => onChange(next === 'unset' ? undefined : kind === 'boolean' ? next === '"true"' : JSON.parse(next))}
		/>
	</Field>
{:else if kind === 'boolean'}
	<Toggle {label} fullWidth checked={value === true} {onChange} />
{:else}
	<Field {label} {error}>
		{#if kind === 'number'}
			<Input class="lab-input" multiline={false} type="number" step="any" value={typeof value === 'number' ? value : ''} oninput={(event) => {
				const input = event.currentTarget;
				if (Number.isFinite(input.valueAsNumber)) onChange(input.valueAsNumber);
				else if (!input.validity.badInput && input.value === '') clear();
			}} />
		{:else if kind === 'string'}
			{#if label === 'code' || label === 'source' || (typeof value === 'string' && value.includes('\n'))}
				<Input class="lab-input" multiline rows={3} value={String(value ?? '')} oninput={(event) => onChange(event.currentTarget.value)} />
			{:else}
				<Input class="lab-input" multiline={false} value={String(value ?? '')} oninput={(event) => onChange(event.currentTarget.value)} />
			{/if}
		{:else}
			<Input class="lab-input" multiline rows={2} placeholder="JSON value" value={draft ?? JSON.stringify(value) ?? ''} oninput={(event) => editJson(event.currentTarget.value)} />
		{/if}
	</Field>
	{#if allowUnset && schema?.optional && value !== undefined}
		<button type="button" class="loaf-button transparent" aria-label={`unset ${label}`} onclick={clear}>unset</button>
	{/if}
{/if}
