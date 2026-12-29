<script lang="ts">
	import { onMount } from 'svelte';
	import PageContainer from '$lib/components/misc/PageContainer.svelte';
	import Field from '$lib/components/misc/field.svelte';
	import FieldLabel from '$lib/components/misc/field-label.svelte';
	import Input from '$lib/components/inputs-and-buttons/Input.svelte';
	import FlavorPicker from '$components/nav/FlavorPicker.svelte';
	import ColorPicker from '$lib/components/inputs-and-buttons/ColorPicker.svelte';
	import Toggle from '$lib/components/inputs-and-buttons/Toggle.svelte';
	import Navbar from '$lib/components/nav/Navbar.svelte';
	import NavTab from '$lib/components/nav/NavTab.svelte';
	import { examplePages, resolveExample } from '$lib/site/examples/example-pages';
	import PlayIcon from '@iconify-svelte/hugeicons/play';
	import DownloadIcon from '@iconify-svelte/hugeicons/download-01';
	import TaskIcon from '@iconify-svelte/hugeicons/task-01';
	import MediaIcon from '@iconify-svelte/hugeicons/book-open-01';
	import DialogContainer from '$lib/components/dialog/DialogContainer.svelte';
	import { flavorDefinitions } from '$lib/state/flavor-registry';
	import Steps from '$lib/components/misc/Steps.svelte';
	import Codeblock from '$lib/components/misc/Codeblock.svelte';
	import type { FlavorDefinition } from '$lib/types/flavor-definition';
	import ExampleSource from '$lib/site/examples/example-source.svelte';
	type SetupInstruction = { title: string; text: string; language: string; code: string };
	const colors = [
		['--loaf-surface', 'Page'],
		['--loaf-surface-secondary', 'Secondary surface'],
		['--loaf-text', 'Text'],

		['--loaf-accent', 'Accent'],
		['--loaf-accent-secondary', 'Secondary accent'],
		['--loaf-info', 'Info'],
		['--loaf-success', 'Success'],
		['--loaf-warning', 'Warning'],
		['--loaf-error', 'Error'],
		['--loaf-nav-bg', 'Navbar'],
		['--loaf-nav-highlight', 'Navbar highlight'],
		['--loaf-nav-highlight-active', 'Active navbar text']
	];
	const defaultBase = 'skypiea';
	let base = $state(defaultBase);
	let draft = $state<FlavorDefinition>({
		name: 'My flavor',
		description: 'A little space of my own',
		iconSrc: '/favicon.png',
		isDark: false,
		cssVariables: {}
	});
	let preview = $state('music');
	let frame: HTMLIFrameElement;
	let ready = $state(false);
	let previewVisible = $state(false);
	let hydrated = $state(false);
	const storageKey = 'loafkit-workshop-v1';
	let previewHeight = $state(640);
	let mode = $state<'existing' | 'new' | null>(null);
	let navbar = $state(true);
	let setupCurrentStep = $state('0');
	const step = $derived(Number(setupCurrentStep));
	let close = $state<() => void>(() => {});
	const previewIcons = [PlayIcon, TaskIcon, DownloadIcon, MediaIcon];
	const steps: SetupInstruction[] = $derived.by(() => {
		if (!mode) return [];
		const name = JSON.stringify(draft.name).replace(/</g, '\\u003c');
		const literal = JSON.stringify(draft, null, '\t').replace(/</g, '\\u003c');
		const theme = `import { registerFlavor, initializeFlavors, flavor } from '@ciabi/loafkit-ui';\n\nexport function initializeTheme() {\n\tregisterFlavor(${literal.replace(/\n/g, '\n\t')});\n\tinitializeFlavors({ defaultFlavor: ${name}, storageKey: 'app-flavor' });\n}\n\n// Later, select this registered flavor from a control:\nexport function selectTheme() {\n\tflavor.set(${name});\n}`;
		const includeNavbar = mode === 'new' && navbar;
		const layout = `<script lang="ts">\n\timport { onMount, type Snippet } from 'svelte';\n\timport '@ciabi/loafkit-ui/app.css';\n\timport { Basket, Loaf${includeNavbar ? ', Navbar, NavTab' : ''} } from '@ciabi/loafkit-ui';\n\timport { initializeTheme } from '$lib/theme';\n\tlet { children }: { children: Snippet } = $props();\n\tonMount(initializeTheme);\n</scr` + `ipt>\n\n<Basket>\n\t<Loaf>{@render children()}</Loaf>${includeNavbar ? '\n\t<Navbar position="left-bottom">\n\t\t<NavTab label="Home" href="/" active />\n\t</Navbar>' : ''}\n</Basket>`;
		return [
			...(mode === 'new' ? [{ title: 'Create a SvelteKit app', text: 'Run the Svelte CLI, choose a minimal TypeScript app, then enter its directory. These steps guide you; no files have been created.', language: 'bash', code: 'npx sv create my-loaf-app\ncd my-loaf-app\nnpm install' }] : []),
			{ title: 'Install Loafkit UI', text: mode === 'new' ? 'Run this in your new Svelte 5 project.' : 'Run this in your Svelte 5 project. Keep your existing app structure when adding a theme.', language: 'bash', code: 'npm install @ciabi/loafkit-ui' },
			{ title: 'Register your flavor', text: 'Create src/lib/theme.ts. This definition is the current preview draft. Put your own image at iconSrc if you use a flavor picker.', language: 'typescript', code: theme },
			{ title: mode === 'new' ? 'Add the app shell' : 'Initialize in your layout', text: mode === 'new' ? 'Create src/routes/+layout.svelte. app.css includes the reset, library styles and fonts.' : 'Merge this into src/routes/+layout.svelte. Import global CSS once, then initialize on mount. Keep your existing shell if you already have one.', language: 'svelte', code: layout },
			{ title: 'Run and select your theme', text: 'The registered draft is the default on first visit. A valid saved app-flavor selection wins on later visits. Call selectTheme from a control to select this flavor explicitly.', language: 'svelte', code: `<script lang="ts">\n\timport { selectTheme } from '$lib/theme';\n</scr` + `ipt>\n\n<h1>Make yourself at home</h1>\n<button onclick={selectTheme}>Use {${name}}</button>\n\n<!-- Start the development server with npm run dev. -->` }
		];
	});
	const valid = $derived(!!draft.name.trim());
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
	function notifyPreviewParent() {
		frame?.contentWindow?.postMessage({ type: 'loafkit-preview-parent-ready' }, location.origin);
	}
	function selectWorkflow(event: MouseEvent) {
		const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('.workshop__workflow a[href^="#"]');
		if (!link) return;
		event.preventDefault();
		preview = resolveExample(link.hash.slice(1));
	}
	chooseBase(defaultBase);
	onMount(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
			if (saved?.version === 1) {
				if ($flavorDefinitions.some((item) => item.name === saved.base)) chooseBase(saved.base);
				preview = resolveExample(saved.preview);
				const value = saved.draft;
				if (
					value &&
					typeof value.name === 'string' &&
					typeof value.description === 'string' &&
					typeof value.iconSrc === 'string' &&
					typeof value.isDark === 'boolean' &&
					colors.every(
						([key]) => key === '--loaf-info' || typeof value.cssVariables?.[key] === 'string'
					)
				) {
					const cssVariables = Object.fromEntries(
						colors.map(([key]) => [key, value.cssVariables[key]])
					);
					if (typeof cssVariables['--loaf-info'] !== 'string') {
						cssVariables['--loaf-info'] = '#4273FA';
					}
					draft = {
						name: value.name.slice(0, 60),
						description: value.description.slice(0, 160),
						iconSrc: value.iconSrc,
						isDark: value.isDark,
						cssVariables: { ...draft.cssVariables, ...cssVariables }
					};
				}
				if (typeof saved.navbar === 'boolean') navbar = saved.navbar;
			}
		} catch {
			/* Storage may be unavailable or contain an invalid draft. */
		}
		hydrated = true;
		const requested = new URL(location.href).searchParams.get('example');
		if (requested) preview = resolveExample(requested);
		const requestedFlavor = new URL(location.href).searchParams.get('flavor');
		if (requestedFlavor && $flavorDefinitions.some(item => item.name === requestedFlavor)) chooseBase(requestedFlavor);
		const receive = (event: MessageEvent) => {
			if (event.origin !== location.origin || event.source !== frame?.contentWindow) return;
			const type = event.data?.type;
			if (type === 'loafkit-preview-ready') ready = true;
			if (type === 'loafkit-preview-rendered') previewVisible = true;
			if (
				previewVisible &&
				(type === 'loafkit-preview-rendered' || type === 'loafkit-preview-height') &&
				Number.isFinite(event.data.height)
			)
				previewHeight = Math.max(320, event.data.height);
		};
		window.addEventListener('message', receive);
		notifyPreviewParent();
		return () => window.removeEventListener('message', receive);
	});
	$effect(() => {
		if (!hydrated) return;
		try {
			localStorage.setItem(
				storageKey,
				JSON.stringify({ version: 1, base, draft, preview, navbar })
			);
		} catch {
			/* Keep the workshop usable without storage. */
		}
	});
	$effect(() => {
		const payload = JSON.parse(JSON.stringify({ type: 'loafkit-preview', draft, preview }));
		if (ready) frame?.contentWindow?.postMessage(payload, location.origin);
	});
</script>

<svelte:head
	><title>try it out | loafkit ui</title><meta
		name="description"
		content="Make a Loafkit flavor, try it across real components, and follow setup steps generated from your palette."
	/></svelte:head
>
<PageContainer pageId="workshop" maxWidth="120rem">
	<div class="workshop">
		<div class="workshop__layout">
			<div class="workshop__settings" >
				<div class="workshop__fields">

					<FlavorPicker
						pickerOnly
						title="choose a base flavor"
						description="this will be the flavor that you build off of"
						selected={base}
						onSelect={(definition) => chooseBase(definition.name)}
						style='overscroll-behavior: auto !important;'
					/>

					<Field
						><FieldLabel htmlFor="draft-name">flavor name</FieldLabel><Input
							placeholder=""
							id="draft-name"
							bind:value={draft.name}
							maxLength={60}
							required
						/></Field
					>
					<Field
						><FieldLabel htmlFor="draft-description">description</FieldLabel><Input
							placeholder=""
							id="draft-description"
							bind:value={draft.description}
							maxLength={160}
						/></Field
					>
					<Field
						><FieldLabel htmlFor="draft-icon">app icon path</FieldLabel><Input
							placeholder=""
							id="draft-icon"
							bind:value={draft.iconSrc}
						/></Field
					>
					<Toggle
						label="Dark treatment"
						checked={draft.isDark}
						onclick={() => {
							draft.isDark = !draft.isDark;
						}}
						fullWidth
					/>
					<fieldset class="workshop__colors">
						<legend>palette</legend>{#each colors as [key, label] (key)}<Field
								class="workshop__color"
								><FieldLabel htmlFor={`draft-${key.slice(2)}`}>{label}</FieldLabel><ColorPicker
									id={`draft-${key.slice(2)}`}
									aria-label={label}
									bind:value={draft.cssVariables[key]}
								/></Field
							>{/each}
					</fieldset>
					<p class="workshop__hint">
						local draft only. your saved site flavor stays as it is. check text and button contrast
						before using your palette.
					</p>
				</div>
			</div>
			<section class="workshop__main" aria-label="live flavor preview">
				<div class="workshop__actions">
					<ExampleSource example={preview} {draft} />

					<button
						class="loaf-primary"
						disabled={!valid}
						onclick={() => {
							setupCurrentStep = '0';
							mode = 'existing';
						}}>use this theme in your project</button
					><button
						disabled={!valid}
						onclick={() => {
							setupCurrentStep = '0';
							mode = 'new';
						}}>create a new project with this theme</button
					>
				</div>
				<div class="workshop__preview-shell">
					<div
						class="workshop__workflow"
						data-loaf-flavor
						data-flavor-type={draft.isDark ? 'dark' : 'light'}
						style:--loaf-text={draft.cssVariables['--loaf-text']}
						style:--loaf-nav-bg={draft.cssVariables['--loaf-nav-bg']}
						style:--loaf-nav-bg-hover={draft.cssVariables['--loaf-nav-bg-hover'] ?? 'var(--loaf-hover-overlay)'}
						style:--loaf-nav-highlight={draft.cssVariables['--loaf-nav-highlight']}
						style:--loaf-nav-highlight-active={draft.cssVariables['--loaf-nav-highlight-active']}
						style:--loaf-accent={draft.cssVariables['--loaf-accent']}
						style:--loaf-accent-secondary={draft.cssVariables['--loaf-accent-secondary']}
						onclick={selectWorkflow}
					>
						<Navbar
							test
							position="top"
							style="border-radius: var(--loaf-radius-lg) var(--loaf-radius-lg) 0 0;"
						>
							{#each examplePages as example, index (example.id)}
								<NavTab
									label={example.name}
									href={`#${example.id}`}
									Icon={previewIcons[index]}
									active={preview === example.id}
								/>
							{/each}
						</Navbar>
					</div>
					<iframe
						class="workshop__preview"
						class:workshop__preview--music={preview === 'music'}
						class:workshop__preview--downloader={preview === 'downloader'}
						class:workshop__preview--tracker={preview === 'media'}
						style:visibility={previewVisible ? undefined : 'hidden'}
						style:--preview-height={`${preview === 'conversation' ? 640 : previewHeight}px`}
						title="interactive loafkit flavor preview"
						src="/workshop/preview/"
						bind:this={frame}
						onload={notifyPreviewParent}
					></iframe>
				</div>

				{#if !valid}<p role="status">give your flavor a name.</p>{/if}
			</section>
		</div>
	</div>
</PageContainer>
{#if mode}
	<DialogContainer
		id="theme-setup"
		aria-labelledby="theme-setup-title"
		bind:close
		onClose={() => (mode = null)}
	>
		<div class="dialog-body setup">
			<header class="setup__header">
				<h2 id="theme-setup-title">
					{mode === 'new' ? 'Create a project with your theme' : 'Use your theme'}
				</h2>
				<button aria-label="close setup" onclick={close}>close</button>
			</header>
			{#if mode === 'new'}<Toggle
					label="Include a navbar?"
					checked={navbar}
					onclick={() => {
						navbar = !navbar;
					}}
					fullWidth
				/>{/if}
			<Steps
				variant="focused"
				showStepButtons
				bind:currentStep={setupCurrentStep}
				aria-label="theme setup steps"
				steps={steps.map((item, index) => ({
					id: String(index),
					title: item.title,
					children: itemContent
				}))}
			/>
			<p>{steps[step].text}</p>
			<Codeblock code={steps[step].code} language={steps[step].language} title={steps[step].title} />
			<footer class="setup__footer">
				<span>Step {step + 1} of {steps.length}</span>
				<div>
					<button disabled={step === 0} onclick={() => (setupCurrentStep = String(step - 1))}>back</button
					>{#if step < steps.length - 1}<button class="loaf-primary" onclick={() => (setupCurrentStep = String(step + 1))}
							>next</button
						>{:else}<button class="loaf-primary" onclick={close}>done</button>{/if}
				</div>
			</footer>
		</div>
	</DialogContainer>
{/if}
{#snippet itemContent()}{/snippet}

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
		grid-template-columns: 30rem minmax(0, 1fr);
		gap: 2rem;
		align-items: stretch;
		height: 100%;
		min-height: 0;
	}
	.workshop__settings {
		min-height: 0;
		overflow: hidden;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0.75rem 0.75rem;
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-lg);
	}
	.workshop__settings::details-content {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		overflow: hidden;
	}
	.workshop__fields {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-height: 0;
		flex: 1;
		overflow-y: auto;
		padding: 0.5rem;
		overscroll-behavior: contain;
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

	.workshop__colors {
		border: 0;
		padding: 0;
		margin: 0;
		min-width: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));

		gap: 0.25rem;
	}
	legend {
		grid-column: 1 / -1;
		font-weight: 600;
		margin-bottom: 0.5rem;
	}
	:global(.workshop__color) {
		min-width: 0;
		padding-block: 0.125rem;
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
	.workshop__preview {
		display: block;
		width: 100%;
		height: 0;
		flex: 1;
		min-height: 0;
		border: 0;
		border-radius: 0 0 var(--loaf-radius-lg) var(--loaf-radius-lg);
		background: var(--loaf-surface);
		box-shadow: var(--loaf-shadow-md);
	}
	.workshop__preview-shell {
		min-width: 0;
		min-height: 0;
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.workshop__workflow {
		flex: 0 0 auto;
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
		overflow: scroll;
		align-items: stretch;
		min-width: 0;
	}
	.setup__header,
	.setup__footer {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}



	.setup__footer div {
		display: flex;
		gap: 0.5rem;
	}

	:global(#workshop) {
		height: 100%;
		min-height: 0;
	}
	@media (max-width: 64rem) {
		:global(#workshop) {
			height: auto;
		}
		.workshop {
			height: auto;
		}
		.workshop__settings {
			max-height: 34rem;
		}
		.workshop__layout {
			grid-template-columns: 1fr;
			height: auto;
		}
		.workshop__main {
			grid-row: 1;
		}
		.workshop__preview {
			height: calc(var(--preview-height, 640px) + 2px);
			flex: none;
		}
		.workshop__preview--music,
		.workshop__preview--downloader {
			/* These examples fill the frame, so size it independently of their content. */
			height: clamp(320px, 100dvh, 900px);
		}
		.workshop__preview--tracker {
			height: min(calc(var(--preview-height, 640px) + 2px), 65dvh);
		}
		.workshop__colors {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		 .workshop__colors {
			grid-template-columns: minmax(0, 1fr);
		}
		.setup__header {
			align-items: start;
		}
		.setup__header h2 {
			font-size: 1.1rem;
		}
	}
</style>
