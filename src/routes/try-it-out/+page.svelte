<script lang="ts">
	import { onMount } from 'svelte';
	import PageContainer from '$lib/components/misc/PageContainer.svelte';
	import Field from '$lib/components/misc/field.svelte';
	import FieldLabel from '$lib/components/misc/field-label.svelte';
	import Input from '$lib/components/inputs-and-buttons/Input.svelte';
	import Selector from '$lib/components/inputs-and-buttons/Selector.svelte';
	import Toggle from '$lib/components/inputs-and-buttons/Toggle.svelte';
	import { examplePages } from '$lib/site/example-pages';
	import DialogContainer from '$lib/components/dialog/DialogContainer.svelte';
	import Codeblock from '$lib/components/misc/Codeblock.svelte';
	import { flavorDefinitions } from '$lib/state/flavor-registry';
	import { themeSetup } from '$lib/site/theme-setup';
	import type { FlavorDefinition } from '$lib/types/flavor-definition';
	const colors = [
		['--loaf-surface', 'Page'],
		['--loaf-surface-secondary', 'Secondary surface'],
		['--loaf-text', 'Text'],
		['--loaf-text-on-accent', 'Text on accent'],
		['--loaf-accent', 'Accent'],
		['--loaf-accent-secondary', 'Secondary accent'],
		['--loaf-success', 'Success'],
		['--loaf-warning', 'Warning'],
		['--loaf-error', 'Error'],
		['--loaf-nav-bg', 'Navbar'],
		['--loaf-nav-highlight', 'Navbar highlight'],
		['--loaf-nav-active-highlight', 'Active navbar text']
	];
	let base = $state('rain');
	let draft = $state<FlavorDefinition>({
		name: 'My flavor',
		description: 'A little space of my own',
		iconPath: '/favicon.png',
		isDark: false,
		cssVariables: {}
	});
	let preview = $state('conversation');
	let frame: HTMLIFrameElement;
	let ready = $state(false);
	let mode = $state<'existing' | 'new' | null>(null);
	let navbar = $state(true);
	let step = $state(0);
	let close = $state<() => void>(() => {});
	const steps = $derived(themeSetup(draft, mode === 'new', mode === 'new' && navbar));
	const valid = $derived(
		!!draft.name.trim() &&
			colors.every(([key]) => /^#[\da-f]{6}$/i.test(draft.cssVariables[key] ?? ''))
	);
	function chooseBase(name: string) {
		const definition = $flavorDefinitions.find((item) => item.name === name);
		if (!definition) return;
		base = name;
		draft = {
			...definition,
			name: 'My flavor',
			description: 'A little space of my own',
			cssVariables: { ...definition.cssVariables }
		};
	}
	onMount(() => {
		chooseBase('rain');
		const requested = new URL(location.href).searchParams.get('example');
		if (examplePages.some((item) => item.id === requested)) preview = requested!;
		const receive = (event: MessageEvent) => {
			if (
				event.origin === location.origin &&
				event.source === frame?.contentWindow &&
				event.data?.type === 'loafkit-preview-ready'
			)
				ready = true;
		};
		window.addEventListener('message', receive);
		return () => window.removeEventListener('message', receive);
	});
	$effect(() => {
		const payload = JSON.parse(JSON.stringify({ type: 'loafkit-preview', draft, preview }));
		if (ready && valid) frame?.contentWindow?.postMessage(payload, location.origin);
	});
</script>

<svelte:head
	><title>Try it out | Loafkit UI</title><meta
		name="description"
		content="Make a Loafkit flavor, try it across real components, and follow setup steps generated from your palette."
	/></svelte:head
>
<PageContainer pageId="try-it-out" maxWidth="90rem">
	<div class="workshop">
		<div class="workshop__layout">
			<details class="workshop__settings" open>
				<summary>Flavor settings</summary>
				<div class="workshop__fields">
					<Selector
						id="draft-base"
						title="Base flavor"
						ariaLabel="Start from a flavor"
						selected={base}
						options={$flavorDefinitions.map((item) => ({ value: item.name, text: item.name }))}
						onSelect={chooseBase}
					/>
					<Field
						><FieldLabel htmlFor="draft-name">Flavor name</FieldLabel><Input
							placeholder=""
							id="draft-name"
							bind:value={draft.name}
							maxLength={60}
							required
						/></Field
					>
					<Field
						><FieldLabel htmlFor="draft-description">Description</FieldLabel><Input
							placeholder=""
							id="draft-description"
							bind:value={draft.description}
							maxLength={160}
						/></Field
					>
					<Field
						><FieldLabel htmlFor="draft-icon">App icon path</FieldLabel><Input
							placeholder=""
							id="draft-icon"
							bind:value={draft.iconPath}
						/></Field
					>
					<Toggle
						title="Dark treatment"
						enabled={draft.isDark}
						onClick={() => {
							draft.isDark = !draft.isDark;
						}}
						full
					/>
					<fieldset class="workshop__colors">
						<legend>Palette</legend>{#each colors as [key, label] (key)}<label
								class="workshop__color"
								><span>{label}</span><input
									type="color"
									aria-label={label}
									bind:value={draft.cssVariables[key]}
								/></label
							>{/each}
					</fieldset>
					<p class="workshop__hint">
						Local draft only. Your saved site flavor stays as it is. Check text and button contrast
						before using your palette.
					</p>
				</div>
			</details>
			<section class="workshop__main" aria-label="Live flavor preview">
				<div class="workshop__actions">
					<button
						class="button--primary"
						disabled={!valid}
						onclick={() => {
							step = 0;
							mode = 'existing';
						}}>Use this theme in your project</button
					><button
						disabled={!valid}
						onclick={() => {
							step = 0;
							mode = 'new';
						}}>Create a new project with this theme</button
					>
				</div>
				<div class="workshop__toolbar">
					<Selector
						id="preview-page"
						title="Try a workflow"
						ariaLabel="Preview page"
						selected={preview}
						options={examplePages.map((item) => ({ value: item.id, text: item.name }))}
						onSelect={(value) => (preview = value)}
					/>
				</div>
				<iframe
					class="workshop__preview"
					title="Interactive Loafkit flavor preview"
					src="/try-it-out/preview/"
					bind:this={frame}
				></iframe>

				{#if !valid}<p role="status">
						Give your flavor a name and use a six-digit hex color for each palette entry.
					</p>{/if}
			</section>
		</div>
	</div>
</PageContainer>
{#if mode}
	<DialogContainer
		id="theme-setup"
		labelledBy="theme-setup-title"
		bind:close
		onClose={() => (mode = null)}
	>
		<div class="dialog-body setup">
			<header class="setup__header">
				<h2 id="theme-setup-title">
					{mode === 'new' ? 'Create a project with your theme' : 'Use your theme'}
				</h2>
				<button aria-label="Close setup" onclick={close}>Close</button>
			</header>
			{#if mode === 'new'}<Toggle
					title="Include a navbar?"
					enabled={navbar}
					onClick={() => {
						navbar = !navbar;
					}}
					full
				/>{/if}
			<nav class="setup__steps" aria-label="Setup steps">
				{#each steps as item, index (item.title)}<button
						class:active={step === index}
						aria-current={step === index ? 'step' : undefined}
						onclick={() => (step = index)}>{index + 1}. {item.title}</button
					>{/each}
			</nav>
			<div class="setup__content" aria-live="polite">
				<h3>{steps[step].title}</h3>
				<p>{steps[step].text}</p>
				<Codeblock
					code={steps[step].code}
					language={steps[step].language}
					title={steps[step].title}
				/>
			</div>
			<footer class="setup__footer">
				<span>Step {step + 1} of {steps.length}</span>
				<div>
					<button disabled={step === 0} onclick={() => (step -= 1)}>Back</button
					>{#if step < steps.length - 1}<button class="button--primary" onclick={() => (step += 1)}
							>Next</button
						>{:else}<button class="button--primary" onclick={close}>Done</button>{/if}
				</div>
			</footer>
		</div>
	</DialogContainer>
{/if}

<style>
	.workshop {
		height: 100%;
		min-height: 0;
	}
	p {
		margin: 0;
		line-height: 1.6;
	}
	.workshop__layout {
		display: grid;
		grid-template-columns: 17rem minmax(0, 1fr);
		gap: 2rem;
		align-items: stretch;
		height: 100%;
		min-height: 0;
	}
	.workshop__settings {
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.25rem;
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-lg);
	}
	.workshop__fields {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-top: 1rem;
		min-width: 0;
	}
	.workshop__fields :global(.input-wrapper) {
		min-width: 0;
		width: 100%;
		box-sizing: border-box;
	}
	.workshop__fields :global(.toggle-container) {
		min-width: 0;
		box-sizing: border-box;
	}
	summary {
		cursor: pointer;
		font-weight: 600;
	}
	.workshop__colors {
		border: 0;
		padding: 0;
		margin: 0;
		min-width: 0;
	}
	legend {
		font-weight: 600;
		margin-bottom: 0.5rem;
	}
	.workshop__color {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0;
		font-size: 0.875rem;
	}
	.workshop__color input {
		width: 2.5rem;
		height: 2rem;
		padding: 0.125rem;
		cursor: pointer;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-sm);
		background: var(--loaf-surface);
	}
	.workshop__hint {
		font-size: 0.8rem;
	}
	.workshop__main {
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.workshop__toolbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
		flex-shrink: 0;
	}
	.workshop__preview {
		display: block;
		width: 100%;
		height: 0;
		flex: 1;
		min-height: 0;
		border: 1px solid var(--loaf-border-color);
		border-radius: var(--loaf-radius-lg);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-shadow-md);
	}
	.workshop__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		flex-shrink: 0;
	}
	.setup.dialog-body {
		width: min(62rem, calc(100vw - 2rem));
		max-height: 90dvh;
		gap: 1rem;
		align-items: stretch;
		min-width: 0;
		font-size: 0.9rem;
	}
	.setup__header,
	.setup__footer {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.setup__header h2 {
		margin: 0;
		font-size: 1.25rem;
		line-height: 1.3;
	}
	.setup__steps {
		min-width: 0;
		max-width: 100%;
		display: flex;
		gap: 0.5rem;
		overflow: auto;
		flex-shrink: 0;
		padding: 0.2rem;
	}
	.setup__steps button {
		white-space: nowrap;
		font-size: 0.8rem;
	}
	.setup__steps .active {
		background: var(--loaf-accent);
		color: var(--loaf-text-on-accent);
	}
	.setup__content {
		width: 100%;
		min-width: 0;
		min-height: 0;
		overflow: auto;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.setup__content h3 {
		margin: 0;
		font-size: 1rem;
	}
	.setup__footer div {
		display: flex;
		gap: 0.5rem;
	}
	@media (max-width: 60rem) {
		.workshop__layout {
			grid-template-columns: 14rem minmax(0, 1fr);
			gap: 1rem;
		}
	}
	:global(#try-it-out) {
		height: 100%;
		min-height: 0;
	}
	@media (max-width: 45rem) {
		:global(#try-it-out) {
			height: auto;
		}
		.workshop {
			height: auto;
		}
		.workshop__settings {
			overflow: visible;
		}
		.workshop__layout {
			grid-template-columns: 1fr;
			height: auto;
		}
		.workshop__main {
			grid-row: 1;
		}
		.workshop__preview {
			height: 65dvh;
			flex: none;
		}
		.workshop__colors {
			display: grid;
			grid-template-columns: 1fr 1fr;
			column-gap: 1rem;
		}
		.setup__header {
			align-items: start;
		}
		.setup__header h2 {
			font-size: 1.1rem;
		}
	}
</style>
