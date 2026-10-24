import type { Component } from 'svelte';

export interface DocMetadata {
	title: string;
	description: string;
	order: number;
	section?: string;
	canonical?: string;
	headings: { id: string; text: string; depth: number }[];
}

export const documentModules = import.meta.glob<{ default: Component; metadata: DocMetadata }>(
	'./content/**/*.svx',
	{
		eager: true
	}
);

export const documents = Object.entries(documentModules)
	.map(([file, { metadata: meta }]) => {
		const slug = file.replace('./content/', '').replace(/\.svx$/, '');
		return {
			...meta,
			slug,
			file,
			href: `/docs/${slug}/`,
			section: meta.section ?? (slug.includes('/') ? slug.split('/')[0] : 'getting-started')
		};
	})
	.sort((a, b) => a.order - b.order);

// Compatibility references stay routable; the family page owns navigation.
export const navigationDocuments = documents.filter((doc) => !doc.canonical);

export const sectionTitle = (section: string) =>
	section
		.split('-')
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(' ');

export const sectionLinks = (() => {
	const groups = new Map<
		string,
		{
			label: string;
			href?: string;
			collapsible?: boolean;
			open?: boolean;
			children?: { label: string; href: string }[];
		}
	>();
	for (const doc of navigationDocuments) {
		if (!doc.section) {
			groups.set(doc.slug, { label: doc.title, href: doc.href });
			continue;
		}
		if (!groups.has(doc.section))
			groups.set(doc.section, {
				label: sectionTitle(doc.section),
				collapsible: true,
				open: true,
				children: []
			});
		groups.get(doc.section)!.children!.push({ label: doc.title, href: doc.href });
	}
	const entries = [...groups.entries()];
	const customization = entries.find(([key]) => key === 'customization');
	const remaining = entries.filter(([key]) => key !== 'customization');
	if (customization) remaining.splice(1, 0, customization);
	return remaining.map(([, value]) => value);
})();
