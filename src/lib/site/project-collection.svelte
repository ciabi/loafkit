<script lang="ts">
	import Card from '../components/misc/Card.svelte';
	import Tags from '../components/misc/Tags.svelte';
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import DialogContainer from '../components/dialog/DialogContainer.svelte';
	let projects = $state(['Sunday reading club', 'Little library']);
	let visible = $state(false);
	let name = $state('');
	let submitted = $state(false);
	let close = $state<() => void>(() => {});
	const invalid = $derived(submitted && (!name.trim() || projects.includes(name.trim())));
	function create(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		if (!name.trim() || projects.includes(name.trim())) return;
		projects = [...projects, name.trim()];
		close();
	}
</script>

<div class="project-collection">
	<div class="project-collection__heading">
		<div>
			<h2>Your little corner</h2>
			<p>Good ideas grow better together.</p>
		</div>
		<button
			class="button--primary"
			onclick={() => {
				name = '';
				submitted = false;
				visible = true;
			}}>New project</button
		>
	</div>
	{#each projects as project, index (project)}<Card variant={index % 2 ? 'ghost' : 'flat'}
			><div class="project-collection__row">
				<div>
					<h3>{project}</h3>
					<p>
						{index === 0
							? 'A shared shelf for the weekend.'
							: 'A new place to collect good things.'}
					</p>
				</div>
				<Tags tags={[{ name: index === 0 ? 'Shared' : 'Personal' }]} />
			</div></Card
		>{/each}
	<p role="status">{projects.length} projects in your collection</p>
</div>
{#if visible}
	<DialogContainer
		id="create-project"
		labelledBy="create-project-title"
		bind:close
		onClose={() => (visible = false)}
	>
		<form class="dialog-body project-collection__dialog" onsubmit={create} novalidate>
			<h2 id="create-project-title">Start something small</h2>
			<p>Give your new collection a name.</p>
			<Field
				><FieldLabel htmlFor="new-project-name">Project name</FieldLabel><Input
					placeholder=""
					id="new-project-name"
					bind:value={name}
					required
					maxLength={60}
					ariaInvalid={invalid}
					ariaDescribedBy={invalid ? 'project-name-error' : undefined}
				/>{#if invalid}<p id="project-name-error" class="field__error" role="alert">
						Choose a name you haven't used yet.
					</p>{/if}</Field
			>
			<div class="project-collection__actions">
				<button type="button" onclick={close}>Cancel</button><button
					class="button--primary"
					type="submit">Create project</button
				>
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
	.project-collection__actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
</style>
