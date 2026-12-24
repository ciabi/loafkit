<div align="center"><img width="1172" height="637" alt="image" src="https://github.com/user-attachments/assets/724369b5-13f6-4594-8a18-71dce84bdad5" /></div>

<div align="center">loafkit is a comfy Svelte web package, with an emphasis on colors and components with personality. this web template isn't released yet, <b>though anyone can use the component library: loafkit-ui</b></div>

<div align="center">explore loafkit-ui at https://loafkit.ciabi.dev</div>


## installation

### installing loafkit-ui
you'll need a Svelte 5 app and a Node 24 or higher

```sh
npm install @ciabi/loafkit-ui
```

### using loafkit-ui

in +page.svelte:
```svelte
<script>
	import '@ciabi/loafkit-ui/styles.css';
	import { Card, Input, Field, FieldLabel } from '@ciabi/loafkit-ui';
	let title = $state('welcome to the bakery ');
	let saved = $state('');
</script>

<Card title="add to your collection">
	<Field>
		<FieldLabel htmlFor="collection-title">collection name</FieldLabel>
		<Input id="collection-title" bind:value={title} />
	</Field>
	<button type="button" onclick={() => saved = title}>save collection</button>
	{#if saved}<p role="status">saved {saved}</p>{/if}
</Card>
```

`@ciabi/loaf-web` is the legacy package name for the same library build. it’s recommended you use the package `@ciabi/loafkit`, though both have the same code. loafkit also includes an optional *Bricolage Grotesque* font


## working on this repository

this repository contains the library and its documentation app. contributors should read [AGENTS.md](AGENTS.md), [COMPONENTS.md](COMPONENTS.md) and [DESIGN.md](DESIGN.md) before changing components. the existing gallery at `src/routes/gallery/+page.svelte` is the manual capability and regression page.

the repository provides `npm run dev` for local development, `npm run check`, `npm run lint` and `npm run test` for their respective checks, and `npm run quality` plus `npm run smoke:consumer` for the release workflow. these are contributor commands, not setup steps for consuming the package. [RELEASING.md](RELEASING.md) owns the dual-package release procedure.

MIT licensed. [source and issues](https://github.com/ciabi/loafkit).
___