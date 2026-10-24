import { JSDOM } from 'jsdom';

const base = new URL(process.argv[2] || 'http://localhost:5175');
const sitemap = await fetch(new URL('/sitemap.xml', base));
if (!sitemap.ok) throw new Error(`Sitemap returned ${sitemap.status}`);
const xml = new JSDOM(await sitemap.text(), { contentType: 'application/xml' });
const paths = [...xml.window.document.querySelectorAll('loc')].map(
	(node) => new URL(node.textContent).pathname
);
const pages = new Map();
let checked = 0;

async function readPage(path) {
	if (!pages.has(path)) {
		const response = await fetch(new URL(path, base));
		if (!response.ok) throw new Error(`Internal route ${path} returned ${response.status}`);
		pages.set(path, new JSDOM(await response.text()).window.document);
	}
	return pages.get(path);
}

for (const path of paths) {
	const document = await readPage(path);
	for (const anchor of document.querySelectorAll('a[href]')) {
		const url = new URL(anchor.getAttribute('href'), new URL(path, base));
		if (url.origin !== base.origin) continue;
		const target = await readPage(url.pathname);
		if (url.hash && !target.getElementById(decodeURIComponent(url.hash.slice(1)))) {
			throw new Error(`Missing anchor ${url.pathname}${url.hash}, linked from ${path}`);
		}
		checked++;
	}
}
const missing = await fetch(new URL('/docs/this-guide-does-not-exist/', base));
if (missing.status !== 404)
	throw new Error(`Missing guide returned ${missing.status}, expected 404`);
console.log(
	`Validated ${paths.length} sitemap pages and ${checked} internal links/anchors. Missing guide returns 404.`
);
