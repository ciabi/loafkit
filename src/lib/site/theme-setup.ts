import type { FlavorDefinition } from '../types/flavor-definition';

export function themeSetup(definition: FlavorDefinition, newProject: boolean, navbar: boolean) {
	const name = JSON.stringify(definition.name).replace(/</g, '\\u003c');
	const literal = JSON.stringify(definition, null, '\t').replace(/</g, '\\u003c');
	const theme = `import { registerFlavor, initializeFlavors, flavor } from '@ciabi/loafkit-ui';\n\nexport function initializeTheme() {\n\tregisterFlavor(${literal.replace(/\n/g, '\n\t')});\n\tinitializeFlavors({ defaultFlavor: ${name}, storageKey: 'app-flavor' });\n}\n\n// Later, select this registered flavor from a control:\nexport function selectTheme() {\n\tflavor.set(${name});\n}`;
	const layout = `<script lang="ts">\n\timport { onMount, type Snippet } from 'svelte';\n\timport '@ciabi/loafkit-ui/app.css';\n\timport { Basket, Loaf${navbar ? ', Navbar, NavTab' : ''} } from '@ciabi/loafkit-ui';\n\timport { initializeTheme } from '$lib/theme';\n\tlet { children }: { children: Snippet } = $props();\n\tonMount(initializeTheme);\n</script>\n\n<Basket>\n\t<Loaf>{@render children()}</Loaf>${navbar ? '\n\t<Navbar position="left-bottom">\n\t\t<NavTab name="Home" path="/" active />\n\t</Navbar>' : ''}\n</Basket>`;
	return [
		...(newProject
			? [
					{
						title: 'Create a SvelteKit app',
						text: 'Run the Svelte CLI, choose a minimal TypeScript app, then enter its directory. These steps guide you; no files have been created.',
						language: 'bash',
						code: 'npx sv create my-loaf-app\ncd my-loaf-app\nnpm install'
					}
				]
			: []),
		{
			title: 'Install Loafkit UI',
			text: 'Run this in your Svelte 5 project. Keep your existing app structure when adding a theme.',
			language: 'bash',
			code: 'npm install @ciabi/loafkit-ui'
		},
		{
			title: 'Register your flavor',
			text: 'Create src/lib/theme.ts. This definition is the current preview draft. Put your own image at iconPath if you use a flavor picker.',
			language: 'typescript',
			code: theme
		},
		{
			title: newProject ? 'Add the app shell' : 'Initialize in your layout',
			text: newProject
				? 'Create src/routes/+layout.svelte. app.css includes the reset, library styles and fonts.'
				: 'Merge this into src/routes/+layout.svelte. Import global CSS once, then initialize on mount. Keep your existing shell if you already have one.',
			language: 'svelte',
			code: layout
		},
		{
			title: 'Run and select your theme',
			text: 'The registered draft is the default on first visit. A valid saved app-flavor selection wins on later visits. Call selectTheme from a control to select this flavor explicitly.',
			language: 'svelte',
			code: `<script lang="ts">\n\timport { selectTheme } from '$lib/theme';\n</script>\n\n<h1>Make yourself at home</h1>\n<button onclick={selectTheme}>Use {${name}}</button>\n\n<!-- Start the development server with npm run dev. -->`
		}
	];
}
