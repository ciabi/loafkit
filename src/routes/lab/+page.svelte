<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { Card, Field, Selector } from '$lib/index.js';
	import { schemas, defaultComponent, exampleDefaults, exampleOptions, exampleParts, samples, type JsonGroup, type JsonValue, type Props } from './catalog.js';
	import JsonFields from './JsonFields.svelte';
	import PropField from './PropField.svelte';

	let selected = $state(defaultComponent);
	let values = $state(exampleDefaults(defaultComponent));
	let extra = $state<Record<string, Props>>({});
	let expanded = $state<Record<string, boolean>>({});
	let revision = $state(0);
	let ready = $state(false);
	let frame: HTMLIFrameElement;
	const parts = $derived(exampleParts(selected));
	const defaults = $derived(exampleDefaults(selected));

	function reset(name = selected) {
		selected = name;
		values = exampleDefaults(name);
		extra = {};
		expanded = {};
		revision += 1;
	}

	function sendProps() {
		const props = $state.snapshot(Object.fromEntries(parts.map((part) => [part, { ...values[part], ...extra[part] }])));
		frame?.contentWindow?.postMessage({ type: 'loaf-lab:props', name: selected, props, reset: revision }, window.location.origin);
	}

	$effect(() => {
		if (ready) sendProps();
	});

	function ping() {
		frame?.contentWindow?.postMessage('loaf-lab:ping', window.location.origin);
	}

	onMount(ping);

	function receive(event: MessageEvent) {
		if (event.origin === window.location.origin && event.source === frame?.contentWindow && event.data === 'loaf-lab:ready') {
			if (ready) sendProps();
			else ready = true;
		}
	}
</script>

<svelte:window onmessage={receive} />
<svelte:head>
	<title>component lab | Loafkit UI</title>
	<meta name="description" content="Try one Loafkit component at a time and edit its props live." />
</svelte:head>

{#snippet prop(part: string, key: string)}
	{@const schema = schemas[part]?.[key]}
	{@const value = values[part]?.[key]}
	{@const change = (next: JsonValue | undefined) => {
		if (next === undefined) delete values[part][key];
		else values[part][key] = next;
	}}
	{#if (value !== null && typeof value === 'object') || (value === undefined && (schema?.kind === 'array' || schema?.kind === 'object'))}
		<JsonFields label={key} value={(value as JsonGroup | undefined) ?? (schema?.kind === 'array' ? [] : {})} {schema} onChange={change} />
	{:else}
		<PropField label={key} {schema} {value} previewText={key === 'children' && typeof samples[part]?.children === 'string'} onChange={change} />
	{/if}
{/snippet}

<div class="lab">
	<header class="lab__header">


			<h1>component lab</h1>
			<p>pick an example, change its props, and try it in the preview.</p>
			<Field label="choose an example">
				<Selector {selected} disabled={!ready} searchable options={exampleOptions} onChange={reset} />
			</Field>
	</header>

	<div class="lab__workspace">
		<section aria-labelledby="lab-preview-heading">
			<Card variant="bordered" title={selected}>

				<iframe bind:this={frame} src={`${resolve('lab/preview/')}?embed`} title={`${selected} preview`} onload={ping}></iframe>
			</Card>
		</section>

		<section class="lab__props" aria-labelledby="lab-props-heading">
			<header class="lab__props-header">
				<h2 id="lab-props-heading">props</h2>
				<button type="button" class="loaf-button transparent" disabled={!ready} onclick={() => reset()}>reset</button>
			</header>
			{#each parts as part (`${revision}:${part}`)}
				<!-- Keep controls in place when a choice removes a prop while its menu is closing. -->
				{@const primary = Object.keys(defaults[part] ?? {})}
				{@const more = Object.keys(schemas[part] ?? {}).filter((key) => !primary.includes(key))}
				<Card variant="bordered" padded={false}>
					{#if parts.length > 1}
						<header class="lab__bar"><h3 id={`lab-part-${part}`}>{part}</h3></header>
					{/if}
					<fieldset class="lab__fields" aria-labelledby={parts.length > 1 ? `lab-part-${part}` : 'lab-props-heading'} disabled={!ready}>
						{#each primary as key (key)}
							{@render prop(part, key)}
						{/each}
						{#if more.length}
							<details class="lab__extra" open={primary.length === 0} ontoggle={(event) => {
								if (event.currentTarget.open) expanded[part] = true;
							}}>
								<summary>more props</summary>
								{#if primary.length === 0 || expanded[part]}
									<div class="lab__more">
										{#each more as key (key)}
											{@render prop(part, key)}
										{/each}
									</div>
								{/if}
							</details>
						{/if}
						<details class="lab__extra" open={primary.length === 0 && more.length === 0}>
							<summary>extra props</summary>
							<JsonFields label="overrides" description="add or remove props in raw JSON, then switch back to edit them as fields." value={extra[part] ?? {}} onChange={(next) => { if (!Array.isArray(next)) extra[part] = next; }} />
						</details>
					</fieldset>
				</Card>
			{/each}
		</section>
	</div>
</div>

<style>
	.lab {
		width: min(100%, 78rem);
		margin-inline: auto;
		padding: clamp(1rem, 3vw, 2.5rem);
	}

	.lab__header, .lab__bar, .lab__props-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--loaf-gap-group);
	}

	.lab__header {
		align-items: start;
		flex-direction: column;
		flex-wrap: wrap;
		margin-block-end: var(--loaf-spacing-lg);
	}

	.lab__header h1, .lab__bar h2, .lab__bar h3, .lab__props-header h2, .lab p { margin: 0; }
	.lab__header p { margin-block-start: var(--loaf-spacing-xs); }
	.lab p { color: var(--loaf-text-muted); }
	.lab__bar h2, .lab__bar h3, .lab__props-header h2 { font-size: var(--loaf-font-size-base, 1rem); }
	.lab__bar h2::after, .lab__bar h3::after, .lab__props-header h2::after, .lab h1::after { content: none; }

	.lab__workspace {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(17rem, 24rem);
		align-items: start;
		gap: var(--loaf-gap-group);
	}

	.lab__bar {
		min-block-size: 3.25rem;
		padding: var(--loaf-spacing-xs) var(--loaf-panel-padding);
		border-block-end: var(--loaf-border-width) solid var(--loaf-border-strong);
	}

	.lab__props { display: grid; gap: var(--loaf-gap-inline); }
	.lab__props-header { padding-inline: var(--loaf-panel-padding); }
	.lab__bar code { overflow-wrap: anywhere; }
	.lab :global(.lab-input) { box-sizing: border-box; }
	.lab iframe {
		display: block;
		inline-size: 100%;
		block-size: clamp(20rem, 55vh, 35rem);
		border: 0;
		border-radius: var(--loaf-panel-radius);
		background: var(--loaf-surface);
	}

	.lab__fields, .lab__more {
		display: grid;
		gap: var(--loaf-gap-inline);
		min-inline-size: 0;
	}

	.lab__fields { margin: 0; border: 0; padding: var(--loaf-panel-padding); gap: var(--loaf-gap-group); }
	.lab__extra { border-block-start: var(--loaf-border-width) solid var(--loaf-border-strong); padding-block-start: var(--loaf-spacing-sm); }
	.lab__extra summary { cursor: pointer; }
	.lab__extra[open] summary { margin-block-end: var(--loaf-spacing-sm); }

	@media (max-width: 48rem) {
		.lab__workspace { grid-template-columns: minmax(0, 1fr); }
		.lab iframe { block-size: 19rem; }
	}
</style>
