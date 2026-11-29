import { expect, it } from 'vitest';
import { documents, navigationDocuments } from '../src/docs';
import { searchEntries } from '../src/docs/search-index.server';
import { searchDocs } from '../src/docs/search';

it('indexes only canonical pages and links sections to the rendered metadata anchors', () => {
	expect(new Set(searchEntries.map((entry) => entry.href)).size).toBe(searchEntries.length);
	expect(searchEntries.filter((entry) => !entry.heading)).toHaveLength(navigationDocuments.length);
	for (const entry of searchEntries) {
		const [href, anchor] = entry.href.split('#');
		const doc = documents.find((doc) => doc.href === href)!;
		expect(doc).toBeDefined();
		expect(doc.canonical).toBeUndefined();
		if (anchor) expect(doc.headings.some((heading) => heading.id === anchor)).toBe(true);
		expect(entry.text).not.toMatch(/<script|<style|\$state\(|import\s+\{[^}]*\}\s+from/);
	}
	expect(searchDocs(searchEntries, 'Input')[0].entry.href).toBe('/docs/components/input/');
	expect(searchDocs(searchEntries, 'hint and error together')[0].entry.href).toBe('/docs/components/field/#hint-and-error-together');
	expect(searchDocs(searchEntries, 'onValueInput').some((entry) => entry.entry.href.startsWith('/docs/components/input/'))).toBe(true);
});
