export const examplePages = [

	{ id: 'conversation', name: 'AI conversation' },

	{ id: 'downloader', name: 'Downloader' },

	{ id: 'tasks', name: 'plan an event' },

	{ id: 'habits', name: 'Habits' },

	{ id: 'recipes', name: 'Recipes' },

	{ id: 'shop', name: 'Studio shop' },

	{ id: 'chat', name: 'Team chat' },

	{ id: 'media', name: 'Anime & manga tracker' },

	{ id: 'collection', name: 'Projects' }

];



// Keep existing bookmarks and saved workshop selections useful.

export function resolveExample(value: unknown) {

	if (value === 'books' || value === 'reading') return 'media';

	return examplePages.some(item => item.id === value) ? String(value) : 'conversation';

}
