<script lang="ts">
	import Rail from './cobalt-clone-a/rail.svelte';
	import SaveView from './cobalt-clone-a/save-view.svelte';
	import SettingsView from './cobalt-clone-a/settings-view.svelte';
	import AboutView from './cobalt-clone-a/about-view.svelte';
	import UpdatesView from './cobalt-clone-a/updates-view.svelte';
	import SecondaryView from './cobalt-clone-a/secondary-view.svelte';
	import { DEFAULT_SETTINGS, type Route, type Settings } from './cobalt-clone-a/model';

	let route = $state<Route>('save');
	let settings = $state<Settings>({ ...DEFAULT_SETTINGS });

	function select(next: Route) {
		route = next;
	}

	function onChange(patch: Partial<Settings>) {
		settings = { ...settings, ...patch };
	}
</script>

<div class="cobalt">
	<Rail {route} onselect={select} />

	<div class="cobalt__content">
		{#if route === 'save'}
			<SaveView {settings} />
		{:else if route === 'settings'}
			<SettingsView {settings} onChange={onChange} />
		{:else if route === 'about'}
			<AboutView />
		{:else if route === 'updates'}
			<UpdatesView />
		{:else}
			<SecondaryView kind={route} />
		{/if}
	</div>
</div>

<style>
	.cobalt {
		display: grid;
		grid-template-columns: 88px minmax(0, 1fr);
		grid-template-areas: 'rail content';
		min-height: 100dvh;
		background: var(--loaf-surface);
		color: var(--loaf-text);
	}

	.cobalt__content {
		grid-area: content;
		display: flex;
		min-width: 0;
		flex-direction: column;
	}

	@media (max-width: 640px) {
		.cobalt {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr);
			grid-template-areas: 'rail' 'content';
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cobalt {
			transition: none;
		}
	}
</style>