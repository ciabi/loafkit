import { getContext, setContext } from 'svelte';

const key = Symbol('field');
interface FieldInfo {
	register?: (part: 'label' | 'hint', id: string, htmlFor?: string) => () => void;
	id?: string;
	labelId?: string;
	description?: string;
	invalid?: boolean;
	required?: boolean;
}

export function provideField(info: FieldInfo) {
	setContext(key, info);
}

export function useField(): FieldInfo {
	const field = getContext<FieldInfo>(key);
	// Nested controls (search, color channels) aren't the field's control.
	provideField({});
	return field ?? {};
}

export function resetWithForm(node: HTMLElement, reset: () => void) {
	const form = ('form' in node ? node.form : node.closest('form')) as HTMLFormElement | null;
	function handleReset(event: Event) {
		queueMicrotask(() => {
			if (!event.defaultPrevented) reset();
		});
	}
	form?.addEventListener('reset', handleReset);
	return { destroy: () => form?.removeEventListener('reset', handleReset) };
}
