
export const migrationSlug = 'migration';

export const migrationOptions = [
	{ value: '1.1.0', label: 'from v1 to v2' },
	{ value: '0.2.x', label: 'from 0.2.x to v1' }
];

export function migrationPath(url: { searchParams: Pick<URLSearchParams, 'get'> }) {
	return url.searchParams.get('from') === migrationOptions[1].value
		? migrationOptions[1].value
		: migrationOptions[0].value;
}

export function migrationHeadings<T extends { depth: number }>(headings: T[]) {
	const start = headings.findIndex((heading) => heading.depth === 2);
	const olderStart = headings.findIndex((heading, index) => index > start && heading.depth === 2);
	return { newest: headings.slice(start, olderStart), older: headings.slice(olderStart) };
}
