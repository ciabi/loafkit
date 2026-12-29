export const migrationSlug = 'migration';

export const migrationOptions = [
	{ value: '1.1.0', label: 'from 1.1.0' },
	{ value: '0.2.x', label: 'from 0.2.x' }
];

export function migrationPath(url: URL) {
	return url.searchParams.get('from') === migrationOptions[1].value
		? migrationOptions[1].value
		: migrationOptions[0].value;
}

export function migrationHeadings<T extends { depth: number }>(headings: T[]) {
	const start = headings.findIndex((heading) => heading.depth === 2);
	const olderStart = headings.findIndex((heading, index) => index > start && heading.depth === 2);
	return { newest: headings.slice(start, olderStart), older: headings.slice(olderStart) };
}
