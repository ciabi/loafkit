<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { Card, Field, Input, Selector, Toggle } from '$lib/index.js';
	import { choices, componentNames, defaultComponent, samples, type Props } from './catalog.js';
	import JsonFields from './JsonFields.svelte';

	let selected = $state(defaultComponent);
	let values = $state<Props>(structuredClone(samples[defaultComponent] ?? {}));
	let extra = $state<Props>({});
	let revision = $state(0);
	let ready = $state(false);
	let frame: HTMLIFrameElement;
	const fields = $derived(Object.entries(samples[selected] ?? {}));

	function reset(name = selected) {
		selected = name;
		values = structuredClone(samples[name] ?? {});
		extra = {};
		revision += 1;
	}

	function sendProps() {
		const props = $state.snapshot<Record<string, unknown>>({ ...values, ...extra });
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

<div class="lab">
	<header class="lab__header">
		<div>
			<h1>component lab</h1>
			<p>pick a Loafkit component, change its props, and try it in the preview.</p>
		</div>
		<div class="lab__picker">
			<Field label="component">
				<Selector {selected} disabled={!ready} searchable options={componentNames.map((name) => ({ label: name, value: name }))} onChange={reset} />
			</Field>
		</div>
	</header>

	<div class="lab__workspace">
		<section aria-labelledby="lab-preview-heading">
			<Card variant="bordered" padded={false}>
				<header class="lab__bar">
					<h2 id="lab-preview-heading">preview</h2>
					<code>{selected}</code>
				</header>
				<iframe bind:this={frame} src={`${resolve('lab/preview/')}?embed`} title={`${selected} preview`} onload={ping}></iframe>
			</Card>
		</section>

		<section aria-labelledby="lab-props-heading">
			<Card variant="bordered" padded={false}>
				<header class="lab__bar">
					<h2 id="lab-props-heading">props</h2>
					<button type="button" class="loaf-button transparent" disabled={!ready} onclick={() => reset()}>reset</button>
				</header>
				<fieldset class="lab__fields" aria-labelledby="lab-props-heading" disabled={!ready}>
					{#each fields as [key, initial] (`${revision}:${key}`)}
						{@const options = choices[selected]?.[key]}
						{@const value = values[key]}
						{#if value !== null && typeof value === 'object'}
							<JsonFields label={key} {value} onChange={(next) => (values[key] = next)} />
						{:else if typeof initial === 'boolean'}
							<Toggle label={key} fullWidth checked={value === true} onChange={(next) => (values[key] = next)} />
						{:else}
							<Field label={key}>
								{#if options}
									<Selector selected={String(values[key])} options={options.map((option) => ({ label: option, value: option }))} onChange={(value) => (values[key] = value)} />
								{:else if typeof initial === 'number'}
									<Input class="lab-input" multiline={false} type="number" step="any" value={Number(values[key])} oninput={(event) => {
										const number = event.currentTarget.valueAsNumber;
										if (Number.isFinite(number)) values[key] = number;
									}} />
								{:else if key === 'code' || key === 'source'}
									<Input class="lab-input" multiline rows={3} value={String(values[key])} oninput={(event) => (values[key] = event.currentTarget.value)} />
								{:else}
									<Input class="lab-input" multiline={false} value={String(values[key])} oninput={(event) => (values[key] = event.currentTarget.value)} />
								{/if}
							</Field>
						{/if}
					{:else}
						<p>no preset controls for this component. add props using raw JSON below.</p>
					{/each}
					<details class="lab__extra" open={fields.length === 0}>
						<summary>extra props</summary>
						{#key revision}
							<JsonFields label="overrides" description="add or remove props in raw JSON, then switch back to edit them as fields." value={extra} onChange={(next) => { if (!Array.isArray(next)) extra = next; }} />
						{/key}
					</details>
				</fieldset>
			</Card>
		</section>
	</div>
</div>

<style>
	.lab {
		width: min(100%, 78rem);
		margin-inline: auto;
		padding: clamp(1rem, 3vw, 2.5rem);
	}

	.lab__header, .lab__bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--loaf-gap-group);
	}

	.lab__header {
		align-items: end;
		flex-wrap: wrap;
		margin-block-end: var(--loaf-spacing-lg);
	}

	.lab__header h1, .lab__bar h2, .lab p { margin: 0; }
	.lab__header p { margin-block-start: var(--loaf-spacing-xs); }
	.lab p { color: var(--loaf-text-muted); }
	.lab__bar h2 { font-size: var(--loaf-font-size-base, 1rem); }
	.lab__bar h2::after, .lab h1::after { content: none; }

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

	.lab__bar code { overflow-wrap: anywhere; }
	.lab :global(.lab-input) { box-sizing: border-box; }
	.lab iframe {
		display: block;
		inline-size: 100%;
		block-size: clamp(20rem, 55vh, 35rem);
		border: 0;
		border-radius: 0 0 var(--loaf-panel-radius) var(--loaf-panel-radius);
		background: var(--loaf-surface);
	}

	.lab__fields {
		display: grid;
		gap: var(--loaf-gap-inline);
		min-inline-size: 0;
	}

	.lab__picker { min-inline-size: min(100%, 15rem); font-weight: var(--loaf-font-weight-semibold); }
	.lab__fields { margin: 0; border: 0; padding: var(--loaf-panel-padding); gap: var(--loaf-gap-group); }
	.lab__extra { border-block-start: var(--loaf-border-width) solid var(--loaf-border-strong); padding-block-start: var(--loaf-spacing-sm); }
	.lab__extra summary { cursor: pointer; }
	.lab__extra[open] summary { margin-block-end: var(--loaf-spacing-sm); }

	@media (max-width: 48rem) {
		.lab__workspace { grid-template-columns: minmax(0, 1fr); }
		.lab iframe { block-size: 19rem; }
	}
</style>
