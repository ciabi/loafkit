# Loafkit UI

Loafkit UI is a Svelte 5 component library for apps with their own colors, artwork and data. it gives you fields, choices, content surfaces, navigation and dialogs that fit together. flavors change the shared palette without making every component a separate theming project.

## start with one component

you'll need a Svelte 5 app and a Node version compatible with the package's `^22.12.0 || >=24.0.0` engine range.

```sh
npm install @ciabi/loafkit-ui
```

```svelte
<script>
	import '@ciabi/loafkit-ui/styles.css';
	import { Card, Input, Field, FieldLabel } from '@ciabi/loafkit-ui';
	let title = $state('Weekend reading');
	let saved = $state('');
</script>

<Card title="A place for good articles">
	<Field>
		<FieldLabel htmlFor="collection-title">Collection name</FieldLabel>
		<Input id="collection-title" bind:value={title} />
	</Field>
	<button type="button" onclick={() => saved = title}>Save collection</button>
	{#if saved}<p role="status">Saved {saved}</p>{/if}
</Card>
```

the example saves local state. connect the action to your database or service when you're ready; the component doesn't choose that part for you.

`@ciabi/loaf-web` is the alternate package name for the same library build. pick one name and use it consistently. the package exposes its components and helpers from the root, plus `styles.css`, `reset.css`, `fonts.css` and `app.css` stylesheet subpaths. `app.css` combines all three sheets. the optional font sheet requests Bricolage Grotesque and Fira Mono from Google Fonts.

## build the rest around the task

- use [the setup guide](src/docs/content/getting-started/installation.svx) for stylesheet choices and the first import.
- use [the layout guide](src/docs/content/getting-started/layout.svx) for Basket, Loaf and a sibling Navbar.
- use [the component chooser](src/docs/content/foundations/component-chooser.svx) to find the public pieces for a screen.
- use [flavors](src/docs/content/foundations/flavors.svx) for app-owned palettes and optional browser persistence.
- use [app artwork](src/docs/content/foundations/app-artwork.svx) for images, visual components and named emotions.
- use [dialogs](src/docs/content/components/dialogs.svx) for managed messages or component-owned modal forms.

native buttons and links already have shared styling. you can use individual components inside your current app layout; a full shell isn't required. your app owns submission, validation rules, asynchronous work and saved data.

## know the package boundary

the documentation site has its own examples, illustrations and flavor definitions. those aren't all package exports. register the definitions your app needs rather than assuming the site's artwork arrives with the library.

the internal Slider isn't currently exported from the package root. DialogHolder remains exported for compatibility but renders nothing; `createDialog` mounts its own view. current prop contracts and exact identifier casing are documented in the component pages and rooted in [src/lib/index.ts](src/lib/index.ts).

## working on this repository

this repository contains the library and its documentation app. contributors should read [AGENTS.md](AGENTS.md), [COMPONENTS.md](COMPONENTS.md) and [DESIGN.md](DESIGN.md) before changing components. the existing gallery at `src/routes/gallery/+page.svelte` is the manual capability and regression page.

the repository provides `npm run dev` for local development, `npm run check`, `npm run lint` and `npm run test` for their respective checks, and `npm run quality` plus `npm run smoke:consumer` for the release workflow. these are contributor commands, not setup steps for consuming the package. [RELEASING.md](RELEASING.md) owns the dual-package release procedure.

MIT licensed. [source and issues](https://github.com/ciabi/loafkit).
