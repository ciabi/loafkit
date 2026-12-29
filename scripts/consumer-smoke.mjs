import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
	cpSync,
	existsSync,
	mkdtempSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	statSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { JSDOM } from 'jsdom';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const fixtureRoot = mkdtempSync(join(tmpdir(), 'loafkit-consumer-'));
const consumerRoot = join(fixtureRoot, 'consumer');
const artifactRoot = join(projectRoot, '.release', 'artifacts');
const forbiddenImport = /^(?:\$app|\$lib|\$components|@iconify-svelte)(?:\/|$)/;
const offline = process.env.npm_config_offline === 'true';

function getOfflineDependencies(rootPackages) {
	if (!offline) return {};

	const lock = JSON.parse(readFileSync(join(projectRoot, 'package-lock.json'), 'utf8'));
	const dependencies = {};
	const queue = [...rootPackages];

	for (let index = 0; index < queue.length; index++) {
		const name = queue[index];
		if (dependencies[name]) continue;

		const lockEntry = lock.packages[`node_modules/${name}`];
		if (!lockEntry?.resolved) throw new Error(`No locked tarball is available for ${name}`);
		if ([['os', process.platform], ['cpu', process.arch]].some(([key, current]) => {
			const supported = lockEntry[key];
			return supported && (supported.includes(`!${current}`) ||
				(supported.some((value) => !value.startsWith('!')) && !supported.includes(current)));
		})) continue;
		dependencies[name] = lockEntry.resolved;

		const manifestPath = join(projectRoot, 'node_modules', name, 'package.json');
		if (!existsSync(manifestPath)) continue;
		const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
		queue.push(...Object.keys(manifest.dependencies ?? {}));
		queue.push(...Object.keys(manifest.optionalDependencies ?? {}));
	}

	return dependencies;
}

const offlineDependencies = getOfflineDependencies([
	'@sveltejs/kit',
	'@sveltejs/vite-plugin-svelte',
	'@types/node',
	'dompurify',
	'isomorphic-dompurify',
	'marked',
	'shiki',
	'svelte',
	'typescript',
	'vite',
	'vitest',
	'jsdom'
]);

function run(command, args, cwd = projectRoot) {
	execFileSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
}

function write(relativePath, contents) {
	const destination = join(consumerRoot, relativePath);
	mkdirSync(resolve(destination, '..'), { recursive: true });
	writeFileSync(destination, contents);
}

function findForbiddenImports(directory) {
	const matches = [];
	const textExtensions = new Set(['.css', '.js', '.svelte', '.ts']);
	function hasForbiddenImport(source, path) {
		if (path.endsWith('.css')) {
			const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
			return [...css.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']/g)]
				.some((match) => forbiddenImport.test(match[1]));
		}
		const scripts = path.endsWith('.svelte')
			? [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1])
			: [source];
		return scripts.some((script) => {
			const module = ts.createSourceFile(path, script, ts.ScriptTarget.Latest, true);
			let forbidden = false;
			function inspect(node) {
				let specifier;
				if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
					specifier = node.moduleSpecifier;
				} else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
					specifier = node.argument.literal;
				} else if (ts.isCallExpression(node) &&
					(node.expression.kind === ts.SyntaxKind.ImportKeyword ||
						(ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
					specifier = node.arguments[0];
				}
				if (specifier && ts.isStringLiteralLike(specifier) && forbiddenImport.test(specifier.text))
					forbidden = true;
				ts.forEachChild(node, inspect);
			}
			inspect(module);
			return forbidden;
		});
	}

	function visit(current) {
		for (const entry of readdirSync(current, { withFileTypes: true })) {
			const path = join(current, entry.name);
			if (entry.isDirectory()) {
				visit(path);
				continue;
			}

			const extension = entry.name.slice(entry.name.lastIndexOf('.'));
			if (!textExtensions.has(extension)) continue;
			if (hasForbiddenImport(readFileSync(path, 'utf8'), path)) matches.push(path);
		}
	}

	visit(directory);
	return matches;
}

try {
	const scannerProbe = join(fixtureRoot, 'import-scanner');
	mkdirSync(scannerProbe);
	writeFileSync(join(scannerProbe, 'example.js'), `const example = "import icon from '@iconify-svelte/hugeicons/loading-03'";`);
	if (findForbiddenImports(scannerProbe).length)
		throw new Error('Import scanner matched example text instead of an actual import');
	writeFileSync(join(scannerProbe, 'runtime.js'), `import icon from '@iconify-svelte/hugeicons/loading-03';`);
	writeFileSync(join(scannerProbe, 'runtime.svelte'), `<script>export { value } from '$lib/value';</script>`);
	writeFileSync(join(scannerProbe, 'runtime.d.ts'), `type Value = import('$components/value').Value;`);
	writeFileSync(join(scannerProbe, 'runtime.css'), `@import '$lib/styles.css';`);
	if (findForbiddenImports(scannerProbe).length !== 4)
		throw new Error('Import scanner missed a shipped module/style import');
	console.log('Import scanner: example strings ignored; JS, Svelte, declaration and CSS imports detected.');
	run('npm', ['run', 'stage:packages']);
	mkdirSync(artifactRoot, { recursive: true });
	const packageNames = ['loafkit-ui', 'loaf-web'];
	const packages = packageNames.map((name) => {
		const directory = join(projectRoot, '.release', name);
		const packResult = JSON.parse(
			execFileSync('npm', ['pack', '--json', '--pack-destination', fixtureRoot], {
				cwd: directory,
				encoding: 'utf8',
				shell: process.platform === 'win32'
			})
		)[0];
		const tarballPath = join(artifactRoot, packResult.filename);
		cpSync(join(fixtureRoot, packResult.filename), tarballPath);
		return { name, directory, packResult, tarballPath };
	});
	writeFileSync(join(artifactRoot, 'pack-results.json'), `${JSON.stringify(packages, null, 2)}\n`);

	const expectedFiles = [
		'dist/index.js',
		'dist/index.d.ts',
		'dist/styles/loaf.css',
		'dist/styles/reset.css',
		'dist/styles/fonts.css',
		'dist/styles/app.css',
		'dist/components/icons/LICENSE.md',
		'LICENSE',
		'README.md',
		'MIGRATING.md',
		...['cancel-circle', 'checkmark-circle-02', 'copy-01', 'github', 'loading-03', 'pipette', 'tick-02'].map((name) => `dist/components/icons/${name}.svelte`),
		'CHANGELOG.md'
	];
	for (const { name, packResult } of packages) {
		const packedFiles = new Set(packResult.files.map((file) => file.path));
		if ([...packedFiles].some((path) => /^dist\/(?:site|assets|flavors)\//.test(path)))
			throw new Error(`${name} includes site-only content`);
		for (const expectedFile of expectedFiles) {
			if (!packedFiles.has(expectedFile))
				throw new Error(`${name} tarball is missing ${expectedFile}`);
		}
	}
	const fileHashes = ({ directory, packResult }) =>
		packResult.files
			.filter((file) => file.path !== 'package.json')
			.map((file) => [
				file.path,
				createHash('sha256')
					.update(readFileSync(join(directory, file.path)))
					.digest('hex')
			]);
	if (JSON.stringify(fileHashes(packages[0])) !== JSON.stringify(fileHashes(packages[1])))
		throw new Error('The two packages contain different library files');
	const stagedImports = packages.flatMap(({ directory }) => findForbiddenImports(join(directory, 'dist')));
	if (stagedImports.length) throw new Error(`Shipped imports cannot resolve:\n${stagedImports.join('\n')}`);

	mkdirSync(consumerRoot, { recursive: true });
	write(
		'package.json',
		JSON.stringify(
			{
				private: true,
				type: 'module',
				scripts: {
					check: 'svelte-kit sync && tsc --noEmit',
					build: 'vite build'
				},
				dependencies: {
					...Object.fromEntries(
						packages.map(({ name, tarballPath }) => [
							`@ciabi/${name}`,
							`file:${tarballPath.replaceAll('\\', '/')}`
						])
					),
					...offlineDependencies
				},
				devDependencies: offline
					? {}
					: {
							'@sveltejs/kit': '^2.70.3',
							'@sveltejs/vite-plugin-svelte': '^5.0.0',
							'@types/node': '^24.3.0',
							svelte: '^5.0.0',
							typescript: '^5.0.0',
							vite: '^6.2.6',
							vitest: '4.1.10',
							jsdom: '29.1.1'
						}
			},
			null,
			2
		)
	);
	write(
		'svelte.config.js',
		"import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';\n\nexport default { preprocess: vitePreprocess() };\n"
	);
	write(
		'vite.config.ts',
		"import { sveltekit } from '@sveltejs/kit/vite';\nimport { defineConfig } from 'vitest/config';\n\nexport default defineConfig({ resolve: { conditions: ['browser'] }, plugins: [sveltekit()], test: { include: ['src/packed.test.ts'], maxWorkers: 2, environment: 'jsdom' } });\n"
	);
	write(
		'tsconfig.json',
		JSON.stringify(
			{ extends: './.svelte-kit/tsconfig.json', compilerOptions: { strict: true } },
			null,
			2
		)
	);
	write(
		'src/app.html',
		'<!doctype html><html lang="en"><head><meta charset="utf-8" />%sveltekit.head%</head><body data-sveltekit-preload-data="hover"><div style="display: contents">%sveltekit.body%</div></body></html>\n'
	);
	write(
		'src/routes/+layout.svelte',
		`<script lang="ts">
	import '@ciabi/loafkit-ui/styles.css';
	import '@ciabi/loafkit-ui/reset.css';
	import '@ciabi/loafkit-ui/fonts.css';
	import '@ciabi/loafkit-ui/app.css';
	import '@ciabi/loaf-web/styles.css';
	import '@ciabi/loaf-web/reset.css';
	import '@ciabi/loaf-web/fonts.css';
	import '@ciabi/loaf-web/app.css';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

{@render children()}
`
	);
	write(
		'src/routes/+page.svelte',
		`<script lang="ts">
	import { onMount } from 'svelte';
	import {
		applyFlavor,
		Basket,
		Card,
		DialogHolder,
		getFlavor,
		listFlavors,
		Loaf,
		registerFlavor,
		Selector,
		Checklist, ColorPicker, PricingCards, GitHubStars, Codegroup, ChatMessage,
		Slider, Steps, OnThisPage, Pagination, Toasts, createToaster,
		type FlavorDefinition, type PaginationLink
	} from '@ciabi/loafkit-ui';
	import { Card as LegacyCard, type FlavorDefinition as LegacyFlavorDefinition } from '@ciabi/loaf-web';
	const legacyFlavor: LegacyFlavorDefinition = {
		name: 'legacy', description: 'legacy import', iconSrc: '/theme.png', isDark: false,
		cssVariables: { '--loaf-accent': '#b45f37' }
	};
	void legacyFlavor;

	const smokeFlavor: FlavorDefinition = {
		name: 'consumer smoke',
		description: 'Packed consumer theme',
		iconSrc: '/theme.png',
		isDark: false,
		cssVariables: { '--loaf-accent': '#b45f37' }
	};
	registerFlavor(smokeFlavor);
	const registeredFlavor = getFlavor(smokeFlavor.name);
	const flavorCount: number = listFlavors().length;
	const nextPage: PaginationLink = { href: '#packed-heading', label: 'packed components' };
	let selected = $state('one');
	const notifications = createToaster({ autoMount: false });
	onMount(() => {
		notifications.success('packed success', { duration: Infinity });
		notifications.error('packed error', { duration: Infinity });
		notifications.loading('packed loading');
		return () => notifications.destroy();
	});

	onMount(() => applyFlavor(smokeFlavor.name));
</script>

<Basket>
	<DialogHolder />
	<Loaf>
		<Card title="Packed consumer">{registeredFlavor?.description} ({flavorCount})</Card>
		<LegacyCard title="Legacy import">same component API</LegacyCard>
		<Selector options={[{ value: 'one', label: 'One' }]} bind:selected />
		<Checklist legend="release checks" items={[{ id: 'icons', label: 'native icons' }]} value={['icons']} />
		<ColorPicker aria-label="accent" value="#4273fa" />
		<PricingCards plans={[{ id: 'local', name: 'local', features: [{ name: 'native icons' }] }]} />
		<GitHubStars repository="ciabi/loafkit" count={12} />
		<Codegroup entries={[{ label: 'setup', code: 'const ready = true;', language: 'javascript' }]} />
		<ChatMessage author="reader" text="packed components render here." />
		<Slider label="progress" value={0.5} />
		{#snippet stepContent()}<p>inspect packed output</p>{/snippet}
		<Steps steps={[{ id: 'pack', title: 'pack', children: stepContent }]} />
		<h2 id="packed-heading">packed components</h2>
		<OnThisPage headings={[{ id: 'packed-heading', text: 'packed components' }]} />
		<Pagination label="packed pagination" next={nextPage} />
		<Toasts toaster={notifications} />
	</Loaf>
</Basket>
`
	);
	write(
		'src/typecheck.ts',
		`import {
	Basket,
	Card,
	DialogHolder,
	Loaf,
	Selector,
	type FlavorDefinition
} from '@ciabi/loafkit-ui';
import { Basket as LegacyBasket, type FlavorDefinition as LegacyFlavorDefinition } from '@ciabi/loaf-web';

const publicComponents = [Basket, Card, DialogHolder, Loaf, Selector];
const flavor: FlavorDefinition = {
	name: 'typed consumer',
	description: 'Declaration smoke test',
	iconSrc: '/theme.png',
	isDark: false,
	cssVariables: { '--loaf-accent': '#b45f37' }
};

void publicComponents;
void flavor;
const legacyComponents = [LegacyBasket];
const legacyFlavor: LegacyFlavorDefinition = flavor;
void legacyComponents;
void legacyFlavor;
`
	);

	const primaryPage = readFileSync(join(consumerRoot, 'src/routes/+page.svelte'), 'utf8');
	write('src/routes/legacy/+page.svelte', primaryPage.replaceAll('@ciabi/loafkit-ui', '@ciabi/temporary-name').replaceAll('@ciabi/loaf-web', '@ciabi/loafkit-ui').replaceAll('@ciabi/temporary-name', '@ciabi/loaf-web'));
	write('src/routes/+page.js', 'export const prerender = true;\n');
	write('src/routes/legacy/+page.js', 'export const prerender = true;\n');
	write('src/packed.test.ts', `import { expect, it, vi } from 'vitest';
import { mount, tick, unmount } from 'svelte';
import * as primary from '@ciabi/loafkit-ui';
import * as legacy from '@ciabi/loaf-web';
it.each([['loafkit-ui', primary], ['loaf-web', legacy]])('renders packed native Toast icons for %s', async (_name, library) => {
	vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
	const notifications = library.createToaster();
	try {
		for (const type of ['success', 'error', 'loading'] as const) notifications.show('packed ' + type, { type, duration: Infinity });
		await tick();
		await tick();
		expect(document.querySelectorAll('.toasts__icon svg')).toHaveLength(3);
		expect(document.querySelectorAll('.toasts__icon svg path[d]')).toHaveLength(4);
		expect(document.querySelector('.toasts__icon svg path[class]')).toBeNull();
	} finally { notifications.destroy(); await tick(); document.body.replaceChildren(); vi.unstubAllGlobals(); }
});
it.each([['loafkit-ui', primary], ['loaf-web', legacy]])('sanitizes packed Card icon strings for %s', async (_name, library) => {
	const target = document.createElement('div');
	const card = mount(library.Card, { target, props: {
		icon: '<svg viewBox="0 0 24 24" onclick=""><path d="M0 0h24v24H0z" /></svg>'
	} });
	try {
		await tick();
		const icon = target.querySelector('.card-icon svg');
		expect(icon?.querySelector('path[d]')).toBeTruthy();
		expect(icon?.hasAttribute('onclick')).toBe(false);
	} finally { await unmount(card); }
});\n`);
	run('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', '--fetch-retries=0', '--fetch-timeout=15000'], consumerRoot);
	run('npm', ['run', 'check'], consumerRoot);
	run('npx', ['--no-install', 'vitest', 'run'], consumerRoot);
	run('npm', ['run', 'build'], consumerRoot);
	const prerenderRoot = join(consumerRoot, '.svelte-kit/output/prerendered/pages');
	const renderedPages = readdirSync(prerenderRoot, { recursive: true })
		.filter((path) => path.endsWith('.html'));
	if (renderedPages.length !== 2) throw new Error('Both package routes must prerender');
	for (const path of renderedPages) {
		const dom = new JSDOM(readFileSync(join(prerenderRoot, path), 'utf8'));
		for (const selector of ['.checklist__check svg path[d]', '.plan-card__feature-icon svg path[d]', '.github-stars svg path[d]']) {
			if (!dom.window.document.querySelector(selector))
				throw new Error(`${path} did not render a packed native icon: ${selector}`);
		}
		dom.window.close();
	}
	console.log('Both package routes prerendered native Checklist, PricingCards and GitHubStars icons.');

	for (const name of packageNames) {
		const installedPackageRoot = join(consumerRoot, 'node_modules', '@ciabi', name);
		const installedManifest = JSON.parse(
			readFileSync(join(installedPackageRoot, 'package.json'), 'utf8')
		);
		if (installedManifest.name !== `@ciabi/${name}`)
			throw new Error(`Incorrect installed package name: ${installedManifest.name}`);
		if (installedManifest.dependencies?.['@iconify-svelte/hugeicons'] ||
			installedManifest.devDependencies || installedManifest.scripts)
			throw new Error(`${name} includes development-only package metadata`);
		const notice = readFileSync(join(installedPackageRoot, 'dist/components/icons/LICENSE.md'), 'utf8');
		if (!notice.includes('MIT License') || !notice.includes('Copyright (c) 2025 Hugeicons'))
			throw new Error(`${name} is missing Hugeicons attribution`);
		const packed = packages.find((entry) => entry.name === name);
		if (JSON.stringify(fileHashes({ ...packed, directory: installedPackageRoot })) !==
			JSON.stringify(fileHashes(packed)))
			throw new Error(`${name} installed tarball payload differs from staging`);
		for (const exportName of ['.', './styles.css', './reset.css', './fonts.css', './app.css']) {
			if (!installedManifest.exports?.[exportName])
				throw new Error(`Missing ${name} package export ${exportName}`);
		}
	}

	const forbiddenMatches = [
		...packages.flatMap(({ directory }) => findForbiddenImports(join(directory, 'dist'))),
		...packageNames.flatMap((name) =>
			findForbiddenImports(join(consumerRoot, 'node_modules', '@ciabi', name, 'dist'))
		),
		...findForbiddenImports(join(consumerRoot, '.svelte-kit', 'output'))
	];
	if (forbiddenMatches.length) {
		throw new Error(`Repository-only imports found:\n${forbiddenMatches.join('\n')}`);
	}

	for (const { name, packResult, tarballPath } of packages) {
		console.log(
			`@ciabi/${name}: ${packResult.files.length} files, ${statSync(tarballPath).size} byte tarball.`
		);
	}
	console.log('Consumer smoke test passed for both package names.');
} finally {
	rmSync(fixtureRoot, { recursive: true, force: true });
}
