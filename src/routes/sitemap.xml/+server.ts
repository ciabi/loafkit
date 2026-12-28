import { documents } from '../../docs';
import type { RequestHandler } from './$types';

export const prerender = false;
const escapeXml = (value: string) =>
	value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const GET: RequestHandler = ({ url }) => {
	const paths = [
		'/',
		'/docs/',
		'/workshop/',
		'/gallery/',
		'/updates/',
		...documents.map((doc) => doc.href)
	];
	const entries = paths
		.map((path) => `<url><loc>${escapeXml(url.origin + path)}</loc></url>`)
		.join('');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`,
		{
			headers: { 'Content-Type': 'application/xml; charset=utf-8' }
		}
	);
};
