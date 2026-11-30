import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { expect, it } from 'vitest';

const root = process.cwd();
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
	license: string;
	files: string[];
	exports: Record<string, unknown>;
	peerDependencies: Record<string, string>;
};

it('keeps the public package entry points, stylesheet paths and license stageable', () => {
	expect(manifest.license).toBe('MIT');
	expect(readFileSync(resolve(root, 'LICENSE'), 'utf8')).toMatch(/^MIT License/m);
	expect(manifest.files).toContain('dist');
	expect(manifest.files).toContain('!dist/site/**');
	expect(manifest.files).toContain('!dist/assets/**');
	expect(manifest.files).toContain('!dist/flavors/**');
	expect(manifest.exports).toMatchObject({
		'.': { types: './dist/index.d.ts', svelte: './dist/index.js' },
		'./styles.css': './dist/styles/loaf.css',
		'./reset.css': './dist/styles/reset.css',
		'./fonts.css': './dist/styles/fonts.css',
		'./app.css': './dist/styles/app.css'
	});
	expect(manifest.peerDependencies.svelte).toMatch(/^\^5\./);
});

it('keeps icons imported by public components as local licensed Svelte components', () => {
	const entry = readFileSync(resolve(root, 'src/lib/index.ts'), 'utf8');
	const componentPaths = [...entry.matchAll(/export \{ default as \w+ \} from ['"](\.\/components\/[^'"]+)['"]/g)]
		.map((match) => resolve(root, 'src/lib', match[1]));
	const iconPaths = new Set<string>();
	for (const componentPath of componentPaths) {
		if (!existsSync(componentPath)) continue;
		const source = readFileSync(componentPath, 'utf8');
		for (const match of source.matchAll(/from ['"]([^'"]*\/icons\/[^'"]+\.svelte)['"]/g)) {
			iconPaths.add(resolve(dirname(componentPath), match[1]));
		}
	}
	expect(iconPaths.size).toBeGreaterThan(0);
	for (const iconPath of iconPaths) {
		expect(existsSync(iconPath), iconPath).toBe(true);
		expect(readFileSync(iconPath, 'utf8'), iconPath).toContain('<svg');
	}
	expect(existsSync(resolve(root, 'src/lib/components/icons/LICENSE.md'))).toBe(true);
});
