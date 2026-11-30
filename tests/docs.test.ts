import { describe, expect, it } from 'vitest';
import { compile } from 'mdsvex';
import { documentHeadings, codeFence } from '../scripts/docs-markdown.mjs';
import { documents, navigationDocuments, sectionLinks } from '../src/docs';
import { readFileSync } from 'node:fs';
import { parse } from 'svelte/compiler';
import { visibleHeadingSpan } from '../src/docs/visible-headings';

describe('visible documentation headings', () => {
	const headings = [
		{ top: 20, bottom: 50 },
		{ top: 150, bottom: 180 },
		{ top: 350, bottom: 380 }
	];
	it('spans every intersecting heading, including partially visible headings', () => {
		expect(visibleHeadingSpan(headings, 40, 360)).toEqual([0, 2]);
		expect(visibleHeadingSpan(headings, 50, 350)).toEqual([1, 1]);
	});
	it('keeps the current section in a long gap and clamps before/after the article', () => {
		expect(visibleHeadingSpan(headings, 190, 300)).toEqual([1, 1]);
		expect(visibleHeadingSpan(headings, -100, 10)).toEqual([0, 0]);
		expect(visibleHeadingSpan(headings, 400, 800)).toEqual([2, 2]);
	});
	it('uses the newly visible heading immediately rather than the previous section', () => {
		expect(visibleHeadingSpan(headings, 100, 200)).toEqual([1, 1]);
		expect(visibleHeadingSpan(headings, 180, 351)).toEqual([2, 2]);
	});
	it('handles a single heading, no headings, and an obscured viewport', () => {
		expect(visibleHeadingSpan([headings[0]], 0, 100)).toEqual([0, 0]);
		expect(visibleHeadingSpan([], 0, 100)).toEqual([-1, -1]);
		expect(visibleHeadingSpan(headings, 200, 100)).toEqual([1, 1]);
	});
});

describe('documentation content', () => {
	it('imports the renderer used by every fenced example and keeps category links valid', () => {
		for (const doc of documents) {
			const source = readFileSync(`src/docs/content/${doc.slug}.svx`, 'utf8');
			if (/^```/m.test(source)) {
				expect(source, doc.slug).toMatch(/import Codeblock from ['"]\$lib\/components\/misc\/Codeblock\.svelte['"]/);
			}
			if (doc.canonical) expect(documents.some((item) => item.slug === doc.canonical)).toBe(true);
		}
		const sections = Object.fromEntries(sectionLinks.map((section) => [section.label, section.children?.map((item) => item.href)]));
		expect(sections.Content).toContain('/docs/components/github-stars/');
		expect(sections['Core App Structure']).toContain('/docs/components/on-this-page/');
		expect(sections['Forms And Choices']).toEqual(expect.arrayContaining(['/docs/components/checklist/', '/docs/components/pricing-cards/']));
		expect(sections.Navigation).toBeUndefined();
		expect(sections.Inputs).toBeUndefined();
	});

	it('indexes guides and references from frontmatter without dropping the original URLs', () => {
		expect(documents.length).toBeGreaterThan(11);
		expect(documents.map((doc) => doc.order)).toEqual(
			[...documents.map((doc) => doc.order)].sort((a, b) => a - b)
		);
		expect(new Set(documents.map((doc) => doc.order)).size).toBe(documents.length);
		for (const doc of documents) {
			expect(doc.title).toBeTruthy();
			expect(doc.description.length).toBeGreaterThan(30);
			expect(doc.headings[0].depth).toBe(1);
			expect(doc.headings.filter((heading) => heading.depth === 2).length).toBeGreaterThanOrEqual(
				1
			);
			expect(new Set(doc.headings.map((heading) => heading.id)).size).toBe(doc.headings.length);
		}
		expect(sectionLinks.reduce((count, item) => count + (item.children?.length ?? 1), 0)).toBe(navigationDocuments.length);
		expect(sectionLinks.map((item) => item.label)).toEqual([
			'Getting Started', 'Customization', 'Core App Structure', 'Forms And Choices', 'Content', 'Overlays'
		]);
		expect(sectionLinks[2].children?.slice(0, 2).map((item) => item.href)).toEqual([
			'/docs/components/basket/', '/docs/components/loaf/'
		]);
		expect(sectionLinks[0].label).toBe('Getting Started');
		expect(sectionLinks[0].children?.[0]).toEqual({
			label: documents[0].title,
			href: '/docs/introduction/'
		});
		expect(sectionLinks[0].children?.map((child) => child.href)).toEqual([
			'/docs/introduction/',
			'/docs/getting-started/installation/',
			'/docs/getting-started/layout/',
			'/docs/foundations/choose-a-component/'
		]);
	});

	it('gives every root-exported component a discoverable reference with a public import', () => {
		const entry = readFileSync('src/lib/index.ts', 'utf8');
		const symbols = [...entry.matchAll(/export \{ default as (\w+) \} from/g)].map((match) => match[1]);
		for (const symbol of symbols) {
			const slug = symbol.replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
				.replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();
			const doc = documents.find((item) => item.slug === `components/${slug}`);
			expect(doc, `${symbol} reference`).toBeDefined();
			const reference = documents.find((item) => item.slug === (doc!.canonical ?? doc!.slug))!;
			const source = readFileSync(`src/docs/content/${reference.slug}.svx`, 'utf8');
			expect(source).toContain('@ciabi/loafkit-ui');
			expect(source).toContain(symbol);
			expect(sectionLinks.flatMap((item) => item.children ?? []).some((item) => item.href === reference.href)).toBe(true);
		}
	});

	it('derives stable linkable IDs and TOC data from the same heading tree', async () => {
		const result = await compile(
			'---\ntitle: Example\n---\n# A room\n\n## Keep **reading**\n\n## Keep reading\n',
			{ remarkPlugins: [documentHeadings] }
		);
		expect((result?.data?.fm as { headings: unknown }).headings).toEqual([
			{ id: 'a-room', text: 'A room', depth: 1 },
			{ id: 'keep-reading', text: 'Keep reading', depth: 2 },
			{ id: 'keep-reading-1', text: 'Keep reading', depth: 2 }
		]);
		expect(result?.code).toContain('id="keep-reading-1"');
		expect(result?.code).toContain('href="#keep-reading-1"');
	});

	it('passes fences to Codeblock as exact raw strings, not highlighted HTML', async () => {
		const source =
			'<script>\n\tconst value = { text: "<&>", template: `hi ${name}` };\n</script>\n<Card>{value.text}</Card>';
		const result = await compile('```svelte\n' + source + '\n```', {
			highlight: { highlighter: codeFence }
		});
		const expression = result!.code.match(/<Codeblock code=\{("(?:[^"\\]|\\.)*")\}/)?.[1];
		expect(expression).toBeTruthy();
		expect(JSON.parse(expression!)).toBe(source);
		parse('<script>import Codeblock from "./codeblock.svelte";</script>' + result!.code);
	});

	it('keeps the actual main Navbar in the shared layout only', () => {
		const layout = readFileSync('src/routes/+layout.svelte', 'utf8');
		expect(layout.match(/<Navbar /g)).toHaveLength(1);
		expect(layout).toContain('position="left-bottom"');
		expect(layout).toContain('label="Home"');
		expect(layout).toContain('label="Docs"');
		expect(layout).toContain('href="/docs/introduction/"');
		expect(layout).toContain('label="Gallery"');
		expect(layout).toContain("page.url.pathname.startsWith('/docs/')");
	});
});
