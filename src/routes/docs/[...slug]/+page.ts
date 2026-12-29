import { error, redirect } from '@sveltejs/kit';
import { documents, documentModules, navigationDocuments } from '../../../docs';
import type { PageLoad, EntryGenerator } from './$types';

export const entries: EntryGenerator = () => [...documents.map((doc) => ({ slug: doc.slug })), { slug: 'components/field-label' }, { slug: 'components/field-description' }, { slug: 'components/nav-tab' }, { slug: 'components/navbar-logo' }, { slug: 'foundations/prop-naming-migration' }];

export const load: PageLoad = ({ params }) => {
	const slug = params.slug.replace(/\/$/, '');
	if (slug === 'components/field-label') redirect(308, '/docs/components/field/#field-label');
	if (slug === 'components/field-description') redirect(308, '/docs/components/field/#field-description');
	if (slug === 'components/nav-tab') redirect(308, '/docs/components/navbar/#nav-tab');
	if (slug === 'components/navbar-logo') redirect(308, '/docs/components/navbar/#navbar-logo');
	if (slug === 'foundations/prop-naming-migration')
		redirect(308, '/docs/migration/#optional-use-bindings-and-committed-change-callbacks');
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
