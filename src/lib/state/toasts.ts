import { mount, unmount, type Snippet } from 'svelte';
import { get, writable, readonly } from 'svelte/store';
import Toasts from '../components/misc/Toasts.svelte';

export type ToastType = 'blank' | 'success' | 'error' | 'loading' | 'custom';
export type ToastPosition =
	| 'top-left'
	| 'top-center'
	| 'top-right'
	| 'bottom-left'
	| 'bottom-center'
	| 'bottom-right';
export type ToastContent = string | Snippet<[ToastEntry]>;
export interface ToastOptions {
	id?: string;
	type?: ToastType;
	duration?: number;
	removeDelay?: number;
	position?: ToastPosition;
	dismissible?: boolean;
	icon?: string | Snippet<[ToastEntry]> | null;
	iconTheme?: { primary: string; secondary: string };
	class?: string;
	style?: string;
	announcement?: string;
	ariaProps?: { role?: 'status' | 'alert'; 'aria-live'?: 'polite' | 'assertive' | 'off' };
}
export interface ToastEntry extends ToastOptions {
	id: string;
	type: ToastType;
	message: ToastContent;
	visible: boolean;
	duration: number;
	removeDelay: number;
	position: ToastPosition;
	dismissible: boolean;
	trigger: Element | null;
	dismiss: () => void;
}
export interface ToasterOptions {
	autoMount?: boolean;
	position?: ToastPosition;
	spacing?: number;
	reverseOrder?: boolean;
	toastOptions?: ToastOptions & Partial<Record<ToastType, ToastOptions>>;
}
export type ToastHandle = (() => void) & {
	id: string;
	remove: () => void;
	update: (message: ToastContent, options?: ToastOptions) => ToastHandle;
};
export interface ToastPromiseMessages<T> {
	loading: ToastContent;
	success: string | ((value: T) => ToastContent);
	error: string | ((error: unknown) => ToastContent);
}
export type ToastController = ReturnType<typeof createToaster>;
const durations: Record<ToastType, number> = {
	blank: 4000,
	success: 2000,
	error: 4000,
	loading: Infinity,
	custom: 4000
};
let sequence = 0;

/** Creating a controller is SSR-safe; showing notifications is browser-only. */
export function createToaster(initial: ToasterOptions = {}) {
	const instanceId = `loaf-toaster-${++sequence}`;
	const entries = writable<ToastEntry[]>([]);
	const settings = writable<ToasterOptions>(initial);
	const records = new Map<
		string,
		{
			options: ToastOptions;
			remaining: number;
			started: number;
			timer?: ReturnType<typeof setTimeout>;
			removal?: ReturnType<typeof setTimeout>;
		}
	>();
	const pauses = new Set<string>();
	let host: ReturnType<typeof mount> | undefined;
	let target: HTMLDivElement | undefined;
	let destroyed = false;
	let listening = false;

	function schedule(entry: ToastEntry) {
		const record = records.get(entry.id)!;
		clearTimeout(record.timer);
		record.started = Date.now();
		if (entry.visible && !pauses.size && Number.isFinite(record.remaining)) {
			record.timer = setTimeout(() => dismiss(entry.id), Math.max(0, record.remaining));
		}
	}
	function pause(reason = 'manual') {
		if (pauses.has(reason)) return;
		if (!pauses.size)
			for (const record of records.values()) {
				clearTimeout(record.timer);
				record.remaining = Math.max(0, record.remaining - (Date.now() - record.started));
			}
		pauses.add(reason);
	}
	function resume(reason = 'manual') {
		if (!pauses.delete(reason) || pauses.size) return;
		for (const entry of get(entries)) schedule(entry);
	}
	const blur = () => pause('window');
	const focus = () => resume('window');
	function ensureHost() {
		if (typeof document === 'undefined')
			throw new Error('createToast is browser-only. Call it from a browser event or onMount.');
		if (destroyed) throw new Error('This toaster has been destroyed.');
		if (!listening) {
			window.addEventListener('blur', blur);
			window.addEventListener('focus', focus);
			listening = true;
		}
		if (get(settings).autoMount !== false && !target?.isConnected) {
			if (host) void unmount(host);
			target = document.createElement('div');
			document.body.append(target);
			host = mount(Toasts, { target, props: { toaster: controller } });
		}
	}
	function restoreFocus(entry: ToastEntry) {
		const active = document.activeElement;
		if (
			active instanceof HTMLElement &&
			active.closest('[data-toaster-id]')?.getAttribute('data-toaster-id') === instanceId &&
			active.closest('[data-toast-id]')?.getAttribute('data-toast-id') === entry.id
		) {
			if (entry.trigger instanceof HTMLElement && entry.trigger.isConnected)
				entry.trigger.focus({ preventScroll: true });
			else active.blur();
		}
	}
	function remove(id?: string) {
		for (const entry of get(entries))
			if (id === undefined || entry.id === id) {
				restoreFocus(entry);
				const record = records.get(entry.id);
				clearTimeout(record?.timer);
				clearTimeout(record?.removal);
				records.delete(entry.id);
			}
		entries.update((items) => items.filter((entry) => id !== undefined && entry.id !== id));
	}
	function dismiss(id?: string) {
		entries.update((items) =>
			items.map((entry) => {
				if (!entry.visible || (id !== undefined && entry.id !== id)) return entry;
				restoreFocus(entry);
				const record = records.get(entry.id)!;
				clearTimeout(record.timer);
				record.removal = setTimeout(() => remove(entry.id), entry.removeDelay);
				return { ...entry, visible: false };
			})
		);
	}
	function show(message: ToastContent, options: ToastOptions = {}): ToastHandle {
		ensureHost();
		const id = options.id ?? `loaf-toast-${++sequence}`;
		const previous = get(entries).find((entry) => entry.id === id);
		const record = records.get(id);
		clearTimeout(record?.timer);
		clearTimeout(record?.removal);
		const own = { ...record?.options, ...options };
		const config = get(settings);
		const type = own.type ?? config.toastOptions?.type ?? 'blank';
		const merged = { ...config.toastOptions, ...config.toastOptions?.[type], ...own };
		const duration = merged.duration ?? durations[type];
		const entry: ToastEntry = {
			...merged,
			id,
			type,
			message,
			visible: true,
			duration,
			position: merged.position ?? config.position ?? 'bottom-right',
			removeDelay: Math.max(0, merged.removeDelay ?? 240),
			// Persistent messages always retain an accessible dismissal route.
			dismissible: !Number.isFinite(duration) || (merged.dismissible ?? false),
			trigger: previous?.trigger ?? document.activeElement,
			dismiss: () => dismiss(id)
		};
		records.set(id, { options: own, remaining: duration, started: Date.now() });
		entries.update((items) =>
			previous ? items.map((item) => (item.id === id ? entry : item)) : [...items, entry]
		);
		schedule(entry);
		return Object.assign(() => dismiss(id), {
			id,
			remove: () => remove(id),
			update: (next: ToastContent, nextOptions: ToastOptions = {}) =>
				show(next, { ...nextOptions, id })
		});
	}
	function configure(options: ToasterOptions) {
		settings.update((current) => ({
			...current,
			...options,
			toastOptions: { ...current.toastOptions, ...options.toastOptions }
		}));
		const config = get(settings);
		entries.update((items) =>
			items.map((entry) => ({
				...entry,
				position:
					records.get(entry.id)?.options.position ??
					config.toastOptions?.[entry.type]?.position ??
					config.toastOptions?.position ??
					config.position ??
					'bottom-right'
			}))
		);
	}
	async function promise<T>(
		task: Promise<T> | (() => Promise<T>),
		messages: ToastPromiseMessages<T>,
		options: ToastOptions & Partial<Record<'loading' | 'success' | 'error', ToastOptions>> = {}
	): Promise<T> {
		const handle = show(messages.loading, { ...options, ...options.loading, type: 'loading' });
		const loadingRecord = records.get(handle.id);
		const settle = (type: 'success' | 'error', message: () => ToastContent) => {
			if (
				!destroyed &&
				records.get(handle.id) === loadingRecord &&
				get(entries).some((entry) => entry.id === handle.id && entry.visible)
			) {
				// Phase options replace loading-only overrides, rather than leaking them into the result.
				records.get(handle.id)!.options = {};
				show(message(), { ...options, ...options[type], id: handle.id, type });
			}
		};
		try {
			const value = await (typeof task === 'function' ? task() : task);
			settle('success', () =>
				typeof messages.success === 'function' ? messages.success(value) : messages.success
			);
			return value;
		} catch (error) {
			settle('error', () =>
				typeof messages.error === 'function' ? messages.error(error) : messages.error
			);
			throw error;
		}
	}
	function destroy() {
		remove();
		destroyed = true;
		if (listening) {
			window.removeEventListener('blur', blur);
			window.removeEventListener('focus', focus);
		}
		if (host) void unmount(host);
		target?.remove();
		pauses.clear();
	}
	const controller = {
		id: instanceId,
		show,
		success: (message: ToastContent, options?: ToastOptions) =>
			show(message, { ...options, type: 'success' }),
		error: (message: ToastContent, options?: ToastOptions) =>
			show(message, { ...options, type: 'error' }),
		loading: (message: ToastContent, options?: ToastOptions) =>
			show(message, { ...options, type: 'loading' }),
		custom: (message: ToastContent, options?: ToastOptions) =>
			show(message, { ...options, type: 'custom' }),
		dismiss,
		remove,
		pause,
		resume,
		promise,
		configure,
		destroy,
		entries: readonly(entries),
		settings: readonly(settings)
	};
	return controller;
}

export const toaster = createToaster();
export const toastEntries = toaster.entries;
export const createToast = Object.assign(toaster.show, {
	success: toaster.success,
	error: toaster.error,
	loading: toaster.loading,
	custom: toaster.custom,
	dismiss: toaster.dismiss,
	remove: toaster.remove,
	promise: toaster.promise
});
