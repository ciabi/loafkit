import { sveltekit } from '@sveltejs/kit/vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import adapter from '@sveltejs/adapter-cloudflare';
import { mdsvex } from 'mdsvex';
import { documentHeadings, codeFence, usageCodegroups } from './scripts/docs-markdown.mjs';
import { defineConfig, normalizePath } from 'vite';
import { labComponents } from './scripts/lab-components.mjs';

const migrationFile = fileURLToPath(new URL('./MIGRATING.md', import.meta.url));

export default defineConfig({
	environments: {
		ssr: {
			optimizeDeps: {
				exclude: ['@iconify-svelte/hugeicons', '@sveltejs/kit']
			}
		}
	},
	plugins: [
		labComponents(normalizePath),
		sveltekit({
			extensions: ['.svelte', '.svx'],
			preprocess: [
				vitePreprocess(),
				{
					markup({ content, filename }) {
						if (!filename?.replaceAll('\\', '/').endsWith('/src/docs/content/migration.svx')) return;
						const [intro, newest, older] = readFileSync(migrationFile, 'utf8').split(/(?=^## )/m);
						return {
							code: content
								.replace('<!-- migration-intro -->', () => intro.trim())
								.replace('<!-- migration-newest -->', () => newest.trim())
								.replace('<!-- migration-older -->', () => older.trim()),
							dependencies: [migrationFile]
						};
					}
				},
				mdsvex({
					extensions: ['.svx'],
					layout: {
						tables: fileURLToPath(new URL('./src/docs/presentation/markdown-layout.svelte', import.meta.url))
					},
					layoutPropForwarding: 'runes',
					remarkPlugins: [documentHeadings, usageCodegroups],
					highlight: { highlighter: codeFence }
				})
			],
			adapter: adapter(),
			alias: {
				'$components/*': './src/lib/components/*',
				$lib: './src/lib',
				'$lib/*': './src/lib/*'
			}
		})
	],
	server: {
		allowedHosts: ['kitchen.loafkit.ciabi.dev'],
		hmr: true // Disables hot module replacement completely
	}
});
