<script lang="ts">
	import { get } from 'svelte/store';
	import { flavor } from '$lib/state/flavors';
	import { getFlavor, registerFlavor } from '$lib/state/flavor-registry';
	import SmallDialogView from '$lib/components/dialog/SmallDialog.svelte';
	import Field from '$lib/components/misc/field.svelte';
	import FieldLabel from '$lib/components/misc/field-label.svelte';
	import FieldDescription from '$lib/components/misc/field-description.svelte';
	import Input from '$lib/components/inputs-and-buttons/Input.svelte';

	let visible = $state(false);
	let name = $state('My reading room');
	let accent = $state('#3b7054');
	let submitted = $state(false);
	let added = $state('');
	let previous = $state('');
	let close = $state<() => void>(() => {});
	const invalidName = $derived(submitted && (!name.trim() || !!getFlavor(name.trim())));
	const invalidColor = $derived(submitted && !/^#[\da-f]{6}$/i.test(accent));

	function save(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		if (!name.trim() || getFlavor(name.trim()) || !/^#[\da-f]{6}$/i.test(accent)) return;
		const base = getFlavor(get(flavor));
		if (!base) return;
		previous = base.name;
		registerFlavor({
			...base,
			name: name.trim(),
			description: 'Created in the documentation workshop',
			cssVariables: {
				...base.cssVariables,
				'--loaf-accent': accent,
				'--loaf-accent-secondary': accent
			}
		});
		flavor.set(name.trim());
		added = name.trim();
		close();
	}
</script>

<div class="flavor-workshop">
	<button
		type="button"
		class="button--primary"
		onclick={() => {
			submitted = false;
			visible = true;
		}}>Create a reading-room flavor</button
	>
	{#if added}
		<p role="status">
			Added “{added}” to the global picker. Custom definitions last until refresh.
		</p>
		<button
			type="button"
			onclick={() => {
				flavor.set(previous);
				added = '';
			}}>Restore previous flavor</button
		>
	{/if}
</div>

{#if visible}
	<SmallDialogView
		id="docs-flavor-workshop"
		title="Make this room yours"
		leftAligned
		bind:close
		onClose={() => (visible = false)}
	>
		<form class="flavor-workshop" onsubmit={save} novalidate>
			<p>Start with the current palette. Choose a unique name and a readable accent color.</p>
			<Field>
				<FieldLabel htmlFor="docs-flavor-name">Flavor name</FieldLabel>
				<Input
					id="docs-flavor-name"
					placeholder="My reading room"
					bind:value={name}
					required
					ariaInvalid={invalidName}
					ariaDescribedBy={invalidName ? 'docs-flavor-name-error' : undefined}
				/>
				{#if invalidName}<p id="docs-flavor-name-error" class="field__error" role="alert">
						Choose a nonempty name that isn't registered yet.
					</p>{/if}
			</Field>
			<Field>
				<FieldLabel htmlFor="docs-flavor-accent">Accent color</FieldLabel>
				<Input
					id="docs-flavor-accent"
					placeholder="#3b7054"
					bind:value={accent}
					ariaInvalid={invalidColor}
					ariaDescribedBy={invalidColor
						? 'docs-flavor-accent-hint docs-flavor-accent-error'
						: 'docs-flavor-accent-hint'}
				/>
				<FieldDescription id="docs-flavor-accent-hint"
					>Use #RRGGBB. Check contrast against the current flavor's text-on-accent color.</FieldDescription
				>
				{#if invalidColor}<p id="docs-flavor-accent-error" class="field__error" role="alert">
						Enter six hexadecimal digits after #.
					</p>{/if}
			</Field>
			<div class="actions">
				<button type="button" onclick={close}>Cancel</button>
				<button type="submit" class="button--primary">Add and apply flavor</button>
			</div>
		</form>
	</SmallDialogView>
{/if}

<style>
	.flavor-workshop {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
		text-align: left;
	}
</style>
