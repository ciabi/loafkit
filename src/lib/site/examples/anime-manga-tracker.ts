export type Kind = 'anime' | 'manga';
export type Entry = {
	id: string;
	kind: Kind;
	title: string;
	total: number | null;
	status: string;
	progress: number;
	rating: number | null;
	start: string;
	end: string;
	repeats: number;
	notes: string;
	deleted?: boolean;
};

// Exact TV adaptations; manga totals count the original numbered serialization.
// Verified sources and scope: .svelte-kit/loafkit-tracker-visual-correction-report.md.
const seeds: { kind: Kind; id: number; title: string; total: number }[] = [
	{ kind: 'anime', id: 1, title: 'cowboy bebop (1998 tv)', total: 26 },
	{ kind: 'anime', id: 5114, title: 'fullmetal alchemist: brotherhood (2009 tv)', total: 64 },
	{ kind: 'anime', id: 1535, title: 'death note (2006 tv)', total: 37 },
	{ kind: 'manga', id: 21, title: 'death note', total: 108 },
	{ kind: 'manga', id: 11, title: 'naruto', total: 700 },
	{ kind: 'manga', id: 12, title: 'bleach', total: 686 }
];

export function fallbackCatalog(): Entry[] {
	return seeds.map((item, index) => ({
		...item,
		id: `mal-${item.id}`,
		status: ['active', 'completed', 'planning'][index % 3],
		progress: index % 3 === 1 ? item.total : 0,
		rating: null,
		start: '', end: '', repeats: 0, notes: ''
	}));
}

export function enrichEntries(entries: Entry[], catalog: Entry[]): Entry[] {
	return entries.map((entry) => {
		const known = catalog.find((item) => item.kind === entry.kind &&
			(item.id === entry.id || item.title === entry.title));
		return entry.total === null && known?.total && entry.progress <= known.total
			? { ...entry, total: known.total } : entry;
	});
}

export function validEntry(item: Entry): boolean {
	return (
		!!item &&
		typeof item.id === 'string' &&
		['anime', 'manga'].includes(item.kind) &&
		typeof item.title === 'string' &&
		typeof item.notes === 'string' &&
		(item.total === null || (Number.isSafeInteger(item.total) && item.total > 0)) &&
		['active', 'completed', 'planning'].includes(item.status) &&
		Number.isSafeInteger(item.progress) &&
		item.progress >= 0 &&
		(item.total === null || item.progress <= item.total) &&
		(item.rating === null ||
			(Number.isFinite(item.rating) && item.rating >= 0 && item.rating <= 10)) &&
		Number.isSafeInteger(item.repeats) &&
		item.repeats >= 0 &&
		[item.start, item.end].every(
			(date) =>
				typeof date === 'string' &&
				(!date ||
					(/^\d{4}-\d{2}-\d{2}$/.test(date) &&
						Number.isFinite(Date.parse(date)) &&
						new Date(date).toISOString().slice(0, 10) === date))
		) &&
		(!item.start || !item.end || item.start <= item.end)
	);
}

