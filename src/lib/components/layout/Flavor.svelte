<script module lang="ts">
	import type { FlavorDefinition } from '../../types/flavor-definition.js';

	type FlavorVariables = Partial<Record<`--${string}`, string>>;
	export type FlavorColors =
		| FlavorVariables
		| (Partial<Omit<FlavorDefinition, 'cssVariables'>> & { cssVariables?: FlavorVariables });
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { flavorDefinitions } from '../../state/flavor-registry.js';
	import { flavorStyle } from '../../state/flavor-scope.js';

	let {
		name,
		colors,
		class: className = '',
		style,
		children
	}: {
		name?: string;
		colors?: FlavorColors;
		class?: string;
		style?: string;
		children: Snippet;
	} = $props();

	const definition = $derived($flavorDefinitions.find((definition) => definition.name === name));
	const isDark = $derived(
		colors && 'isDark' in colors ? colors.isDark ?? definition?.isDark : definition?.isDark
	);
	const variables = $derived.by(() => {
		const variables = { ...definition?.cssVariables };
		const overrides = colors && 'cssVariables' in colors ? colors.cssVariables : colors;
		for (const [key, value] of Object.entries(overrides ?? {})) {
			if (key.startsWith('--') && typeof value === 'string') variables[key] = value;
		}
		return variables;
	});
</script>

<div
	class="flavor {className}"
	data-loaf-flavor={name ?? ''}
	data-flavor-type={isDark === undefined ? undefined : isDark ? 'dark' : 'light'}
	style={flavorStyle(variables) + (style ?? '')}
>
	{@render children()}
</div>

<style>
	:where(.flavor) {
		display: contents;
	}
</style>
