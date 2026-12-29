import { navigationDocuments } from './index';
import { searchText, type SearchEntry } from './search';
import { migrationHeadings, migrationOptions, migrationSlug } from './migration';
import migration from '../../MIGRATING.md?raw';

const sources = import.meta.glob<string>('./content/**/*.svx', {
	eager: true, query: '?raw', import: 'default'
});

export const searchEntries: SearchEntry[] = navigationDocuments.flatMap((doc) => {
	const isMigration = doc.slug === migrationSlug;
	const source = isMigration ? migration : sources[doc.file];
	// The reference data lives in scripts. Read only its display fields, not example state.
	const api = [...source.matchAll(/(?:name|type|description)["']?\s*:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g)]
		.map((match) => match[1].slice(1, -1).replace(/\\(["'])/g, '$1')).join(' ');
	const prose = source.replace(/```[^\n]*\n[\s\S]*?```/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
	const chunks = prose.split(/^#{1,6}\s+.+$/m);
	const headings = doc.headings;
	const olderHeadings = isMigration ? migrationHeadings(headings).older : [];
	const olderHref = `${doc.href}?from=${migrationOptions[1].value}`;
	const base = { title: doc.title, section: doc.section };
	return [
		{ ...base, heading: '', href: doc.href, text: doc.description },
		...headings.map((heading, index) => ({
			...base, heading: heading.text,
			href: `${olderHeadings.includes(heading) ? olderHref : doc.href}#${heading.id}`,
			text: searchText(chunks[index + 1] ?? '') + (heading.text.toLowerCase() === 'api reference' ? ` ${api}` : '')
		}))
	];
});
