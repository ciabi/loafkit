export const examplePages = [
	{ id: 'music', name: 'music' },
	{ id: 'tasks', name: 'plan an event' },
	{ id: 'downloader', name: 'downloader' },
	{ id: 'media', name: 'anime & manga' }
];

export function resolveExample(value: unknown) {
	if (value === 'books' || value === 'reading') return 'media';
	return examplePages.some((item) => item.id === value) ? String(value) : 'music';
}
