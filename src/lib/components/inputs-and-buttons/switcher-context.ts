import { getContext, setContext } from 'svelte';

interface SwitcherContext {
	readonly selected: string;
	readonly disabled: boolean;
	readonly tabStop: string | undefined;
	choose(value: string): void;
	navigate(event: KeyboardEvent, value: string): void;
}

const key = Symbol('switcher');

export function provideSwitcher(context: SwitcherContext) {
	setContext(key, context);
}

export function useSwitcher(): SwitcherContext {
	const context = getContext<SwitcherContext | undefined>(key);
	if (!context) throw new Error('SwitcherItem must be inside a Switcher.');
	return context;
}
