<script lang="ts">
	import '$lib/styles/app.css';
	import { onMount } from 'svelte';
	import { CardHeader, CardTitle, CardDescription, CardContent, CardFooter, SwitcherItem, createToaster, Input } from '$lib/index.js';
	import LinkIcon from '$components/icons/link.svelte';
	import { defaultComponent, exampleDefaults, getComponent } from '../catalog.js';

	let name = $state(defaultComponent);
	let parts = $state(exampleDefaults(defaultComponent));
	const values = $derived(parts[name] ?? {});
	let revision = $state(0);
	let linkStatus = $state('');
	let closed = $state(false);
	let dismissed = $state(false);
	const Selected = $derived(getComponent(name));
	const NavbarLogo = getComponent('NavbarLogo');
	const NavTab = getComponent('NavTab');
	const FieldLabel = getComponent('FieldLabel');
	const FieldDescription = getComponent('FieldDescription');
	const toaster = createToaster();

	function ready() {
		if (window.parent !== window) window.parent.postMessage('loaf-lab:ready', window.location.origin);
	}

	onMount(ready);

	function receive(event: MessageEvent) {
		if (event.origin !== window.location.origin || event.source !== window.parent) return;
		const update = event.data;
		if (update === 'loaf-lab:ping') return ready();
		if (update?.type !== 'loaf-lab:props' || !getComponent(update.name)) return;
		if (name !== update.name || revision !== update.reset) {
			closed = false;
			dismissed = false;
			linkStatus = '';
		}
		name = update.name;
		parts = update.props;
		revision = update.reset;
	}

	function keepPreview(event: MouseEvent) {
		const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
		if (!link) return;
		event.preventDefault();
		linkStatus = `link target: ${link.getAttribute('href')}`;
	}

	const isDialog = $derived(name === 'DialogContainer' || name === 'SmallDialogView' || name === 'PickerDialogView');
	const content = $derived(typeof values.children === 'string' ? values.children : undefined);
	const props = $derived.by((): Record<string, unknown> => {
		const rest = { ...values };
		delete rest.children;
		if (name === 'Table') return { ...rest, children: table };
		if (name === 'Navbar') return { ...rest, children: nav };
		if (name === 'Card') return { ...rest, children: composedCard };
		if (name === 'Switcher') return { ...rest, items: switcherItems };
		if (name === 'Field') return { ...rest, children: composedField };
		if (name === 'FormField') return { ...rest, children: field };
		if (name === 'Flavor') return { ...rest, children: flavorButton };
		if (name === 'Contact') return { ...rest, Icon: LinkIcon };
		if (name === 'Toasts') return { ...rest, toaster };
		if (name === 'Steps' && Array.isArray(rest.steps)) {
			return {
				...rest,
				steps: rest.steps.map((step) => step && typeof step === 'object' && !Array.isArray(step)
					? { ...step, children: stepContent }
					: step)
			};
		}
		const withContent = content === undefined ? rest : { ...rest, children: textContent };
		if (isDialog) return { ...withContent, open: !closed && rest.open !== false, onClose: () => (closed = true) };
		if (name === 'Popover') return { ...withContent, expanded: !dismissed && rest.expanded, onDismiss: () => (dismissed = true) };
		if (name === 'FlavorPicker') return { ...withContent, scope: 'local' };
		return withContent;
	});
</script>

<svelte:window onmessage={receive} />
<svelte:document onclick={keepPreview} />
<svelte:head><title>lab preview | Loafkit UI</title><meta name="robots" content="noindex" /></svelte:head>

{#snippet textContent()}{content}{/snippet}
{#snippet stepContent()}take a moment to finish this step.{/snippet}
{#snippet field()}<Input placeholder="a short story" />{/snippet}
{#snippet switcherItems()}
	{@const { children, value, ...itemProps } = parts.SwitcherItem ?? {}}
	<SwitcherItem {...itemProps} value={typeof value === 'string' ? value : 'paper'}>{children}</SwitcherItem>
	<SwitcherItem value="hardcover">hardcover</SwitcherItem>
{/snippet}
{#snippet composedCard()}
	{@const { children: header, ...headerProps } = parts.CardHeader ?? {}}
	{@const { children: title, ...titleProps } = parts.CardTitle ?? {}}
	{@const { children: description, ...descriptionProps } = parts.CardDescription ?? {}}
	{@const { children: body, ...bodyProps } = parts.CardContent ?? {}}
	{@const { children: footer, ...footerProps } = parts.CardFooter ?? {}}
	<CardHeader {...headerProps}>
		{#if !values.title}<CardTitle {...titleProps}>{title}</CardTitle>{/if}
		{#if !values.description}<CardDescription {...descriptionProps}>{description}</CardDescription>{/if}
		{header}
	</CardHeader>
	<CardContent {...bodyProps}>{body}</CardContent>
	<CardFooter {...footerProps}>{footer}</CardFooter>
{/snippet}
{#snippet composedField()}
	{@const { children: label, ...labelProps } = parts.FieldLabel ?? {}}
	{@const { children: description, ...descriptionProps } = parts.FieldDescription ?? {}}
	{#if FieldLabel && !values.label}
		<FieldLabel {...labelProps}>{label}{values.required ? ' *' : ''}</FieldLabel>
	{/if}
	{#if FieldDescription && !values.description}
		<FieldDescription {...descriptionProps}>{description}</FieldDescription>
	{/if}
	<Input {...parts.Input} />
{/snippet}
{#snippet flavorButton()}<button type="button" class="loaf-button loaf-accent">{content}</button>{/snippet}
{#snippet nav()}
	{#if NavbarLogo}<NavbarLogo {...parts.NavbarLogo} />{/if}
	{#if NavTab}
		<NavTab {...parts.NavTab} />
		<NavTab label="notes" href="#notes" layout={parts.NavTab?.layout} active={parts.NavTab?.active === false} />
	{/if}
{/snippet}
{#snippet table()}
	{#if typeof values.caption === 'string'}<caption>{values.caption}</caption>{/if}
	{#if Array.isArray(values.headings)}<thead><tr>{#each values.headings as heading, index (index)}<th scope="col">{heading}</th>{/each}</tr></thead>{/if}
	<tbody>{#if Array.isArray(values.rows)}{#each values.rows as row, rowIndex (rowIndex)}
		{#if Array.isArray(row)}<tr>{#each row as cell, index (index)}<td>{cell}</td>{/each}</tr>{/if}
	{/each}{/if}</tbody>
{/snippet}

<main class="lab-preview" class:lab-preview--edge={name === 'Basket' || name === 'Loaf' || name === 'Navbar'}>
	{#key `${name}:${revision}`}
		<svelte:boundary>
			{#if name === 'DialogHolder'}
				<p>DialogHolder is deprecated and doesn't render anything.</p>
			{:else if Selected}
				{#if closed && isDialog && values.open !== false}
					<button type="button" class="loaf-button" onclick={() => (closed = false)}>open dialog</button>
				{:else if dismissed && name === 'Popover' && values.expanded}
					<button type="button" class="loaf-button" onclick={() => (dismissed = false)}>open popover</button>
				{:else if name === 'Toasts'}
					<button type="button" class="loaf-button" onclick={() => toaster.show('reading list saved')}>show a toast</button>
				{:else if isDialog && values.open === false}
					<p>the dialog is closed. set <code>open</code> to true to show it.</p>
				{:else if name === 'Popover' && values.expanded === false}
					<p>the popover is closed. set <code>expanded</code> to true to show it.</p>
				{/if}
				<Selected {...props} />
			{/if}
			{#snippet failed(error, retry)}
				<p role="alert">this component couldn't render with these props.</p>
				{#if error instanceof Error}<code>{error.message}</code>{/if}
				<button type="button" class="loaf-button" onclick={retry}>try again</button>
			{/snippet}
		</svelte:boundary>
	{/key}
	{#if linkStatus}<p class="lab-preview__status" role="status">{linkStatus}</p>{/if}
</main>

<style>
	:global(body) { margin: 0; background: var(--loaf-surface); }
	.lab-preview {
		min-block-size: 100dvh;
		padding: clamp(1rem, 4vw, 2rem);
		display: grid;
		align-content: center;
		justify-items: stretch;
		gap: var(--loaf-gap-group);
		overflow-wrap: anywhere;
	}
	.lab-preview--edge { padding: 0; align-content: stretch; }
	.lab-preview__status { font-size: var(--loaf-font-size-sm); color: var(--loaf-text-muted); margin: 0; }
</style>
