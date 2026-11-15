<script lang="ts">
	import './examples.css';
	import Tags from '../components/misc/Tags.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Card from '../components/misc/Card.svelte';
	import { tick } from 'svelte';
	let board: HTMLElement;
	let { compact = false } = $props<{ compact?: boolean }>();
	let tasks = $state([
		{ id: 1, name: 'Add keyboard shortcuts', label: 'Interaction', stage: 0 },
		{ id: 2, name: 'Check dialog on mobile', label: 'Accessibility', stage: 1 },
		{ id: 3, name: 'Write release notes', label: 'Docs', stage: 0 },
		{ id: 4, name: 'Fix empty search state', label: 'UI', stage: 2 }
	]);
	let name = $state('');
	let filter = $state('all');
	let status = $state('');
	let draggedId = $state<number | null>(null);
	let dropColumn = $state<number | null>(null);
	const stages = ['To do', 'In progress', 'Done'];
	function move(id: number, stage: number) {
		const restoreFocus = board
			.querySelector(`[data-task-id="${id}"]`)
			?.contains(document.activeElement);
		const previous = tasks.find((task) => task.id === id);
		if (!previous || stage < 0 || stage >= stages.length) return;
		if (previous.stage === stage) {
			status = `${previous.name} is already in ${stages[stage]}.`;
			return;
		}
		tasks = tasks.map((task) => (task.id === id ? { ...task, stage } : task));
		const task = tasks.find((task) => task.id === id)!;
		status = `${task.name}: ${stages[task.stage]}`;
		if (restoreFocus)
			tick().then(() =>
				board.querySelector<HTMLElement>(`[data-task-id="${id}"] summary`)?.focus()
			);
	}
	function dragEnd() {
		if (draggedId !== null) status = 'Move cancelled. Task stayed in its column.';
		draggedId = null;
		dropColumn = null;
	}
</script>

<section class="workflow" aria-label="development task board" bind:this={board}>
	<div class="workflow__heading">
		<div>
			<h2>project tasks</h2>
			<p class="workflow__meta">
				Release 0.3 · {tasks.filter((task) => task.stage === 2).length}/{tasks.length} done
			</p>
		</div>
	</div>
	{#if !compact}<form
			class="task-board__new"
			onsubmit={(event) => {
				event.preventDefault();
				if (!name.trim()) return;
				tasks = [
					...tasks,
					{
						id: Math.max(...tasks.map((task) => task.id)) + 1,
						name: name.trim(),
						label: 'ui',
						stage: 0
					}
				];
				status = `Added ${name.trim()}`;
				name = '';
			}}
		>
			<Input
				minWidth="0"
				id="task-name"
				aria-label="new task name"
				placeholder="a small task…"
				bind:value={name}
				maxLength={80}
			/><button disabled={!name.trim()}>add task</button>
		</form>
		<Selector
			id="task-filter"
			label="Focus"
			aria-label="filter board"
			selected={filter}
			options={[
				{ value: 'all', label: 'all tasks' },
				{ value: 'Interaction', label: 'interaction' },
				{ value: 'Accessibility', label: 'accessibility' },
				{ value: 'UI', label: 'ui' },
				{ value: 'Docs', label: 'docs' }
			]}
			onValueChange={(value) => (filter = value)}
		/>{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="task-board" tabindex="0" role="region" aria-label="task columns">
		{#each stages as stage, column (stage)}<section
				class="task-board__column"
				aria-label={`${stage} column`}
				class:task-board__column--target={dropColumn === column}
				ondragover={(event) => {
					if (draggedId === null) return;
					event.preventDefault();
					if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
					dropColumn = column;
				}}
				ondragleave={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget as Node)) dropColumn = null;
				}}
				ondrop={(event) => {
					if (draggedId === null) return;
					event.preventDefault();
					move(draggedId, column);
					draggedId = null;
					dropColumn = null;
				}}
			>
				<h3>
					{stage}
					<span
						>{tasks.filter(
							(task) => task.stage === column && (filter === 'all' || task.label === filter)
						).length}</span
					>
				</h3>
				<ul class="workflow__list">
					{#each tasks.filter((task) => task.stage === column && (filter === 'all' || task.label === filter)) as task (task.id)}<li
							class="task-board__task"
							data-task-id={task.id}
							draggable="true"
							class:task-board__task--dragging={draggedId === task.id}
							ondragstart={(event) => {
								if (!event.dataTransfer) return;
								draggedId = task.id;
								event.dataTransfer.effectAllowed = 'move';
								event.dataTransfer.setData('text/plain', String(task.id));
								status = `Moving ${task.name}. Drop in a column, or press Escape to cancel.`;
							}}
							ondragend={dragEnd}
						>
							<Card variant="elevated"
								><div class="task-board__contents">
									<p>{task.name}</p>
									<Tags tags={[{ name: task.label }]} />
									<p class="workflow__meta">
										{task.id === 1
											? 'Mina · shortcuts'
											: task.id === 2
												? 'Jules · phone review'
												: task.id === 3
													? 'Sam · release'
													: 'Mina · search'}
									</p>
									<details class="task-board__move">
										<summary>move task</summary>
										<div class="workflow__actions">
											{#if column > 0}<button
													aria-label={`Move ${task.name} back`}
													onclick={() => move(task.id, column - 1)}>back</button
												>{/if}{#if column < 2}<button
													aria-label={`Move ${task.name} to ${stages[column + 1]}`}
													onclick={() => move(task.id, column + 1)}
													>{column === 0 ? 'Start' : 'Finish'}</button
												>{/if}
										</div>
									</details>
								</div></Card
							>
						</li>{/each}
				</ul>
				{#if dropColumn === column}<p class="task-board__drop-hint">Drop in {stage}</p>{/if}
			</section>{/each}
	</div>
</section>

<style>
	.task-board__new {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.task-board__new :global(.input-wrapper) {
		flex: 1;
		min-width: 0;
	}
	.task-board__new button {
		flex-shrink: 0;
	}
	.task-board {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
	}
	.task-board__column {
		min-width: 0;
		padding: 0.625rem;
		background: var(--loaf-surface-secondary);
		border-radius: var(--loaf-radius-md);
		outline: 2px solid transparent;
		outline-offset: -2px;
	}
	.task-board__column--target {
		outline-color: var(--loaf-accent);
		background: color-mix(in srgb, var(--loaf-accent) 12%, var(--loaf-surface-secondary));
	}
	.task-board__column h3 {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		padding-bottom: 0.625rem;
	}
	.task-board__contents {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}
	.task-board__task {
		-webkit-user-drag: element;
		cursor: grab;
	}
	.task-board__task :global(.card) {
		background: var(--loaf-surface);
	}
	.task-board__move {
		font-size: 0.8rem;
	}
	.task-board__move summary {
		cursor: pointer;
		width: fit-content;
	}
	.task-board__move[open] .workflow__actions {
		padding-top: 0.5rem;
	}
	.task-board__task--dragging {
		opacity: 0.5;
	}
	.task-board__drop-hint {
		font-size: 0.75rem;
		padding-top: 0.75rem;
	}
	.task-board__column .workflow__list {
		min-height: 4rem;
	}
	.task-board__task :global(.card) {
		overflow: visible;
	}
	.task-board__task :global(.card-content.pad) {
		padding: 0.75rem;
	}
	.task-board__column button {
		font-size: 0.8rem;
	}
	@media (max-width: 38rem) {
		.task-board {
			grid-template-columns: repeat(3, minmax(15rem, 1fr));
			overflow-x: auto;
			padding-bottom: 0.75rem;
		}
	}
</style>