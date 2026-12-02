import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import adapter from '@sveltejs/adapter-cloudflare';
import { mdsvex } from 'mdsvex';
import { documentHeadings, codeFence } from './scripts/docs-markdown.mjs';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.svx'],
	preprocess: [
		vitePreprocess(),
		mdsvex({
			extensions: ['.svx'],
			remarkPlugins: [documentHeadings],
			highlight: { highlighter: codeFence }
		})
	],
	kit: {
		adapter: adapter(),
		alias: {
			'$components/*': './src/lib/components/*',
			'$lib/*': './src/lib/*'
		}
	}
};

export default config;
