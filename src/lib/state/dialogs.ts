import { mount, unmount } from 'svelte';
import SmallDialog from '../components/dialog/SmallDialog.svelte';
import PickerDialog from '../components/dialog/PickerDialog.svelte';
import type { DialogInfo } from '../types/dialog.js';

export type DialogMountOptions = { target?: HTMLElement };

type DialogInstance = {
	id: string;
	component?: ReturnType<typeof mount>;
	active: boolean;
};

let current: DialogInstance | undefined;

function dispose(instance: DialogInstance) {
	if (!instance.active) return;
	instance.active = false;
	if (current === instance) current = undefined;
	if (instance.component) void unmount(instance.component);
}

export function createDialog(newDialog: DialogInfo, options: DialogMountOptions = {}): void {
	if (typeof document === 'undefined') {
		throw new Error('createDialog is browser-only. Call it from a browser event or onMount.');
	}
	if (current) dispose(current);
	const instance: DialogInstance = { id: newDialog.id, active: true };
	current = instance;
	const onClose = () => {
		if (!instance.active) return;
		// Release this instance before consumer code can throw or open another dialog.
		dispose(instance);
		newDialog.onClose?.();
	};
	try {
		const target = options.target ?? document.body;
		instance.component = newDialog.type === 'small'
			? mount(SmallDialog, { target, props: { ...newDialog, managed: false, onClose } })
			: mount(PickerDialog, { target, props: { ...newDialog, managed: false, onClose } });
	} catch (error) {
		dispose(instance);
		throw error;
	}
}

export function killDialog(id?: string): void {
	if (current && (!id || current.id === id)) dispose(current);
}
