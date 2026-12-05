import { execFileSync } from 'node:child_process';
import {
	appendFileSync,
	copyFileSync,
	existsSync,
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const scratchRoot = realpathSync(tmpdir());
const markerName = '.loafkit-preflight.json';
const prefix = 'loafkit-preflight-';
const args = process.argv.slice(2);

function cleanup(directory) {
	const workspace = resolve(directory);
	if (
		dirname(workspace) !== scratchRoot ||
		!basename(workspace).startsWith(prefix) ||
		lstatSync(workspace).isSymbolicLink() ||
		realpathSync(workspace) !== workspace
	) {
		throw new Error('Refusing to remove a directory outside the preflight scratch area');
	}
	const marker = JSON.parse(readFileSync(join(workspace, markerName), 'utf8'));
	if (marker.workspace !== workspace || marker.projectRoot !== projectRoot) {
		throw new Error('Preflight ownership marker does not match this checkout');
	}
	rmSync(workspace, { recursive: true, force: true });
}

// Enumerate names through Git, but copy current working files, not HEAD or the index.
function candidateFiles() {
	const names = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
		cwd: projectRoot,
		encoding: 'utf8',
		maxBuffer: 16 * 1024 * 1024
	});
	const generated = new Set([
		'.git',
		'node_modules',
		'dist',
		'build',
		'.svelte-kit',
		'.release',
		'.output',
		'.wrangler',
		'.vercel',
		'.netlify'
	]);
	return [...new Set(names.split('\0').filter(Boolean))].filter((name) => {
		const parts = name.split('/');
		return !parts.some(
			(part) =>
				generated.has(part) ||
				/^\.env(?:\.|$)/i.test(part) ||
				/^\.(?:npmrc|yarnrc(?:\.yml)?|ssh|aws|azure)$/i.test(part) ||
				/^(?:credentials(?:\.json)?|auth\.json)$/i.test(part) ||
				/\.(?:pem|key|p12|pfx)$/i.test(part)
		);
	});
}

function copyCandidate(destination) {
	for (const name of candidateFiles()) {
		const source = resolve(projectRoot, name);
		const location = relative(projectRoot, source);
		if (
			isAbsolute(location) ||
			location === '..' ||
			location.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`)
		) {
			throw new Error(`Source path escapes the checkout: ${name}`);
		}
		if (!existsSync(source)) continue; // Working-tree deletions stay deleted.
		const stat = lstatSync(source);
		if (!stat.isFile() || stat.isSymbolicLink()) {
			throw new Error(`Preflight expects regular source files, not symlinks or submodules: ${name}`);
		}
		const target = join(destination, name);
		mkdirSync(dirname(target), { recursive: true });
		copyFileSync(source, target);
	}
	for (const name of ['package.json', 'package-lock.json', 'scripts/release-preflight.mjs']) {
		if (!existsSync(join(destination, name))) throw new Error(`Candidate is missing ${name}`);
	}
}

function runNpm(arguments_, cwd) {
	// Windows needs cmd.exe to run npm.cmd. All arguments here are fixed script names.
	execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', arguments_, {
		cwd,
		stdio: 'inherit',
		shell: process.platform === 'win32',
		env: { ...process.env, INIT_CWD: cwd }
	});
}

function preflight(keep) {
	const workspace = mkdtempSync(join(scratchRoot, prefix));
	const candidate = join(workspace, 'candidate');
	let retained = false;
	writeFileSync(join(workspace, markerName), JSON.stringify({ workspace, projectRoot }));
	try {
		mkdirSync(candidate);
		copyCandidate(candidate);
		console.log(`Checking a fresh candidate at ${candidate}`);
		runNpm(['ci', '--include=dev'], candidate);
		try {
			runNpm(['run', 'format:check'], candidate);
		} catch (error) {
			if (error.status !== 1) throw error;
			console.warn('Formatting differences found (advisory, matching the Quality workflow).');
		}
		runNpm(['run', 'quality'], candidate);
		runNpm(['run', 'smoke:consumer'], candidate);
		const releaseDir = join(candidate, '.release');
		for (const name of ['loafkit-ui', 'loaf-web']) {
			if (!existsSync(join(releaseDir, name, 'package.json'))) {
				throw new Error(`Checked candidate did not stage ${name}`);
			}
		}
		if (keep) {
			if (process.env.GITHUB_OUTPUT) {
				appendFileSync(
					process.env.GITHUB_OUTPUT,
					`workspace=${workspace}\nrelease_dir=${releaseDir}\n`
				);
			}
			retained = true;
			console.log(`Preflight passed. Checked packages: ${releaseDir}`);
			console.log(
				`Remove when finished: node scripts/release-preflight.mjs --cleanup "${workspace}"`
			);
		} else {
			console.log('Preflight passed. Temporary candidate will be removed.');
		}
	} finally {
		if (!retained) cleanup(workspace);
	}
}

try {
	if (args[0] === '--cleanup' && args.length === 2) {
		cleanup(args[1]);
	} else if (args.length === 0 || (args.length === 1 && args[0] === '--keep')) {
		preflight(args[0] === '--keep');
	} else {
		throw new Error('Usage: release-preflight.mjs [--keep | --cleanup <workspace>]');
	}
} catch (error) {
	console.error(error.message);
	process.exitCode = typeof error.status === 'number' && error.status > 0 ? error.status : 1;
}
