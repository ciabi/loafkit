export interface SearchEntry {
	title: string;
	section: string;
	heading: string;
	href: string;
	text: string;
}

export interface SearchResult {
	entry: SearchEntry;
	kind: 'doc' | 'content';
	score: number;
	excerpt: string;
	children: Omit<SearchResult, 'children'>[];
}

export interface SearchTextSegment {
	text: string;
	matched: boolean;
}

/** Split text into safely renderable, case-insensitive literal query matches. */
export function highlightMatches(text: string, query: string): SearchTextSegment[] {
	const terms = query.trim().split(/\s+/).filter(Boolean);
	if (!terms.length) return [{ text, matched: false }];
	const ranges = terms.flatMap((term) => {
		const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const matches = [...text.matchAll(new RegExp(escaped, 'gi'))];
		return matches.map((match) => [match.index!, match.index! + match[0].length] as const);
	}).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const merged = ranges.reduce<[number, number][]>((all, range) => {
		const previous = all.at(-1);
		if (previous && range[0] < previous[1]) previous[1] = Math.max(previous[1], range[1]);
		else all.push([...range]);
		return all;
	}, []);
	if (!merged.length) return [{ text, matched: false }];
	const segments: SearchTextSegment[] = [];
	let cursor = 0;
	for (const [start, end] of merged) {
		if (cursor < start) segments.push({ text: text.slice(cursor, start), matched: false });
		segments.push({ text: text.slice(start, end), matched: true });
		cursor = end;
	}
	if (cursor < text.length) segments.push({ text: text.slice(cursor), matched: false });
	return segments;
}

/** Keep prose and identifiers, never executable examples or template expressions. */
export function searchText(source: string): string {
	return source
		.replace(/^---\r?\n[\s\S]*?\r?\n---/, '')
		.replace(/```[^\n]*\n[\s\S]*?```/g, '')
		.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\{[^}]*\}/g, ' ')
		.replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[entity] ?? entity)
		.replace(/[#*`|]/g, '')
		.replace(/\s+/g, ' ').trim();
}

export function searchDocs(entries: SearchEntry[], query: string) {
	const phrase = query.toLocaleLowerCase().trim().replace(/\s+/g, ' ');
	if (!phrase) return [];
	const words = phrase.split(' ');
	const groups = new Map<string, { doc?: SearchResult; content: SearchResult['children'] }>();
	const matching = (value: string) => words.every((word) => value.toLocaleLowerCase().includes(word));
	const excerptFor = (entry: SearchEntry) => {
		const match = Math.max(0, entry.text.toLocaleLowerCase().indexOf(words.find((word) => entry.text.toLocaleLowerCase().includes(word)) ?? phrase));
		const start = Math.max(0, match - 45);
		return `${start ? '…' : ''}${entry.text.slice(start, start + 180)}${entry.text.length > start + 180 ? '…' : ''}`;
	};
	for (const entry of entries) {
		const key = entry.href.split('#')[0];
		const group = groups.get(key) ?? { content: [] };
		if (!entry.heading) {
			if (matching(entry.title) || matching(entry.text)) {
				const score = (entry.title.toLocaleLowerCase() === phrase ? 2000 : entry.title.toLocaleLowerCase().includes(phrase) ? 500 : 0)
					+ words.reduce((sum, word) => sum + (entry.title.toLocaleLowerCase().includes(word) ? 40 : 0), 0);
				group.doc = { entry, kind: 'doc', score, excerpt: excerptFor(entry), children: [] };
			}
		} else if (matching(`${entry.heading} ${entry.text}`)) {
			const heading = entry.heading.toLocaleLowerCase();
			group.content.push({ entry, kind: 'content', score: (heading === phrase ? 800 : heading.includes(phrase) ? 400 : 0)
				+ words.reduce((sum, word) => sum + (heading.includes(word) ? 30 : 0), 0), excerpt: excerptFor(entry) });
		}
		groups.set(key, group);
	}
	const results = [...groups.values()].flatMap(({ doc, content }) => {
		if (doc) {
			const exactTitleMatch = doc.entry.title.toLocaleLowerCase().trim().replace(/\s+/g, ' ') === phrase;
			doc.children = exactTitleMatch ? [] : content.sort((a, b) => b.score - a.score || a.entry.heading.localeCompare(b.entry.heading));
			return [doc];
		}
		return content.map((result) => ({ ...result, children: [] }));
	}).sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
	let remaining = 12;
	return results.flatMap((result) => {
		if (!remaining) return [];
		const children = result.children.slice(0, Math.max(0, remaining - 1));
		remaining -= 1 + children.length;
		return [{ ...result, children }];
	});
}
