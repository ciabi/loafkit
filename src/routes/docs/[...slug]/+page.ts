import { error } from '@sveltejs/kit';
import { documents, documentModules, navigationDocuments } from '../../../docs';
import type { PageLoad, EntryGenerator } from './$types';

export const entries: EntryGenerator = () => documents.map((doc) => ({ slug: doc.slug }));

export const load: PageLoad = ({ params }) => {
	const slug = params.slug.replace(/\/$/, '');
	const index = documents.findIndex((doc) => doc.slug === slug);
	if (index < 0) error(404, 'This guide does not exist.');
	const doc = documents[index];
	const module = documentModules[doc.file];
	const navigationIndex = navigationDocuments.findIndex(
		(item) => item.slug === (doc.canonical ?? doc.slug)
	);
	return {
		doc,
		Content: module.default,
		previous: navigationDocuments[navigationIndex - 1],
		next: navigationDocuments[navigationIndex + 1]
	};
};
