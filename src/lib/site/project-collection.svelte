<script lang="ts">
	import FolderAddIcon from '@iconify-svelte/hugeicons/folder-add';
	import Card from '../components/misc/Card.svelte';
	import Tags from '../components/misc/Tags.svelte';
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import DialogContainer from '../components/dialog/DialogContainer.svelte';

	let { compact = false } = $props<{ compact?: boolean }>();
const visibilityOptions = [
		{ value: 'Personal', label: 'Personal' },
		{ value: 'Shared', label: 'Shared' }
	];
	let projects = $state([
		{
			name: 'my personal site',
			desc: 'a small corner of the internet, still taking shape',
			visibility: 'personal'
		},
		{
			name: 'loafkit',
			desc: "the ciabi project you're browsing now",
			visibility: 'shared'
		}
	]);

	let visible = $state(false);
	let name = $state('');
	let desc = $state('');
	let visibility = $state<'Personal' | 'Shared'>('Personal');
	let submitted = $state(false);
	let close = $state<() => void>(() => {});
	import Selector from '$components/inputs-and-buttons/Selector.svelte';
	const nameInvalid = $derived(
		submitted &&
			(!name.trim() || projects.some((p) => p.name.toLowerCase() === name.trim().toLowerCase()))
	);
	const descInvalid = $derived(submitted && !desc.trim());

	function create(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		if (nameInvalid || descInvalid) return;

		projects = [
			...projects,
			{
				name: name.trim(),
				desc: desc.trim(),
				visibility
			}
		];
		close();
	}
</script>

<div class="project-collection">
	<div class="project-collection__heading">
		<div>
			<h2>your projects</h2>
			<p>keep the things you're building in one place.</p>
		</div>
		<button
			class="loaf-primary"
			onclick={() => {
				name = '';
				desc = '';
				visibility = 'Personal';
				submitted = false;
				visible = true;
			}}
		>
			<FolderAddIcon width="1.25rem" height="1.25rem" aria-hidden="true" />
			new project
		</button>
	</div>

	<div class="project-collection__grid">
		{#each projects as project (project.name)}
			<Card variant="flat">
				<div class="project-collection__row">
					<div>
						<h3>{project.name}</h3>
						<p>{project.desc}</p>
					</div>
					<Tags tags={[{ name: project.visibility }]} />
				</div>
			</Card>
		{/each}
	</div>
</div>

{#if visible}
	<DialogContainer
		id="create-project"
		aria-labelledby="create-project-title"
		bind:close
		onClose={() => (visible = false)}
	>
		<form class="dialog-body project-collection__dialog" onsubmit={create} novalidate>
			<h2 id="create-project-title">add a project</h2>

			<Field>
				<FieldLabel htmlFor="new-project-name">project name</FieldLabel>
				<Input
					placeholder="a name you'll remember"
					id="new-project-name"
					bind:value={name}
					required
					maxLength={60}
					aria-invalid={nameInvalid}
					aria-describedby={nameInvalid ? 'project-name-error' : undefined}
				/>
				{#if nameInvalid}
					<p id="project-name-error" class="field__error" role="alert">
						pick a name you haven't used yet.
					</p>
				{/if}
			</Field>


			<Field>
				<FieldLabel htmlFor="new-project-visibility">visibility</FieldLabel>
				<Selector
					id="new-project-visibility"
					options={visibilityOptions}
					bind:selected={visibility}
				/>
			</Field>

			<Field>
				<FieldLabel htmlFor="new-project-desc">project description</FieldLabel>
				<Input
					placeholder="what are you making?"
					id="new-project-desc"
					bind:value={desc}
					required
					multiline
					maxLength={60}
					aria-invalid={descInvalid}
					aria-describedby={descInvalid ? 'project-desc-error' : undefined}
				/>
				{#if descInvalid}
					<p id="project-desc-error" class="field__error" role="alert">
						add a short description for this project.
					</p>
				{/if}
			</Field>

			<div class="project-collection__actions">
				<button type="button" onclick={close}>cancel</button>
				<button class="loaf-primary" type="submit">create project</button>
			</div>
		</form>
	</DialogContainer>
{/if}


<style>
	.project-collection {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.project-collection__heading,
	.project-collection__row {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: center;
		flex-wrap: wrap;
	}
	h2,
	h3,
	p {
		margin: 0;
	}
	h2 {
		font-size: 1.5rem;
		line-height: 1.2;
	}
	h3 {
		font-size: 1rem;
	}
	p {
		line-height: 1.6;
		font-size: 0.9rem;
		margin-top: 0.4rem;
	}
	.project-collection__dialog.dialog-body {
		width: min(28rem, calc(100vw - 2rem));
		max-height: 85dvh;
		overflow: auto;
		gap: 1rem;
		align-items: stretch;
	}
	.project-collection__select {
		padding: 0.5rem;
		border-radius: 0.375rem;
		border: 1px solid var(--loaf-border, #ccc);
		background: transparent;
		color: inherit;
		font: inherit;
	}
	.project-collection__actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.project-collection__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.75rem;
	}
	.project-collection__row {
		align-items: flex-start;
		flex-direction: column;
		min-height: 8rem;
	}

</style>
