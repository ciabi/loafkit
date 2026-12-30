import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import ts from 'typescript';

const entrypoint = fileURLToPath(new URL('../src/lib/index.ts', import.meta.url));
const lib = dirname(entrypoint);

export function readLabComponents(entry = entrypoint, watch = () => {}) {
	watch(entry);
	const index = ts.createSourceFile(entry, readFileSync(entry, 'utf8'), ts.ScriptTarget.Latest, true);
	const files = new Map();
	const exports = new Map();
	const key = (path) => path.replaceAll('\\', '/');
	for (const statement of index.statements) {
		if (!ts.isExportDeclaration(statement) || statement.isTypeOnly || !statement.moduleSpecifier ||
			!ts.isStringLiteral(statement.moduleSpecifier) || !statement.moduleSpecifier.text.endsWith('.svelte') ||
			!statement.exportClause || !ts.isNamedExports(statement.exportClause)) continue;
		const path = key(resolve(dirname(entry), statement.moduleSpecifier.text));
		for (const specifier of statement.exportClause.elements) {
			if (!specifier.isTypeOnly && specifier.propertyName?.text === 'default') exports.set(specifier.name.text, path);
		}
		if (files.has(path + '.ts')) continue;
		watch(path);
		const source = readFileSync(path, 'utf8');
		try {
			const script = parse(source).instance?.content;
			if (script) files.set(path + '.ts', source.slice(script.start, script.end));
		} catch {
			// Vite reports invalid Svelte source. Don't lose the rest of the catalog while editing it.
		}
	}

	const options = {
		strict: true,
		skipLibCheck: true,
		types: [],
		target: ts.ScriptTarget.ESNext,
		module: ts.ModuleKind.Preserve,
		moduleResolution: ts.ModuleResolutionKind.Bundler,
		paths: { '$lib/*': [resolve(lib, '*')], '$components/*': [resolve(lib, 'components', '*')] }
	};
	const host = ts.createCompilerHost(options);
	const getSourceFile = host.getSourceFile.bind(host);
	host.getSourceFile = (name, ...args) => files.has(key(name))
		? ts.createSourceFile(name, files.get(key(name)), ts.ScriptTarget.Latest, true)
		: getSourceFile(name, ...args);
	const program = ts.createProgram([...files.keys()], options, host);
	for (const file of program.getSourceFiles()) {
		if (!files.has(file.fileName) && !program.isSourceFileFromExternalLibrary(file) && !program.isSourceFileDefaultLibrary(file)) watch(file.fileName);
	}
	const checker = program.getTypeChecker();

	function fields(type, location, seen = []) {
		return Object.fromEntries(checker.getPropertiesOfType(type).map((prop) => {
			const type = checker.getTypeOfSymbolAtLocation(prop, location);
			return [prop.name, { ...field(type, location, seen), optional: !!(prop.flags & ts.SymbolFlags.Optional) }];
		}));
	}

	function field(type, location, seen) {
		const value = checker.getNonNullableType(type);
		const types = value.isUnion() ? value.types : [value];
		if (types.every((part) => part.isStringLiteral())) return { kind: 'string', options: types.map((part) => part.value) };
		if (types.every((part) => part.flags & ts.TypeFlags.StringLike)) return { kind: 'string' };
		if (types.every((part) => part.flags & ts.TypeFlags.NumberLike)) return { kind: 'number' };
		if (types.every((part) => part.flags & ts.TypeFlags.BooleanLike)) return { kind: 'boolean' };
		if (types.some((part) => part.getCallSignatures().length || part.getConstructSignatures().length ||
			part.getSymbol()?.declarations?.some((node) => /\/lib\.dom(?:\.iterable)?\.d\.ts$/.test(key(node.getSourceFile().fileName))))) return { kind: 'code' };
		// Keep recursive types and open-ended unions editable as JSON without expanding them forever.
		if (seen.includes(value) || seen.length >= 5) return { kind: 'json' };
		const next = [...seen, value];
		if (checker.isArrayType(value) || checker.isTupleType(value)) {
			const item = checker.getIndexTypeOfType(value, ts.IndexKind.Number);
			return { kind: 'array', item: item && field(item, location, next) };
		}
		if (types.every((part) => part.flags & ts.TypeFlags.Object || part.isIntersection())) {
			return { kind: 'object', fields: Object.assign({}, ...types.map((part) => fields(part, location, next))) };
		}
		return { kind: 'json' };
	}

	return Object.fromEntries([...exports].sort(([a], [b]) => a.localeCompare(b)).map(([name, path]) => {
		const source = program.getSourceFile(path + '.ts');
		const props = {};
		for (const statement of source?.statements ?? []) {
			if (!ts.isVariableStatement(statement)) continue;
			for (const declaration of statement.declarationList.declarations) {
				const call = declaration.initializer;
				if (!call || !ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || call.expression.text !== '$props') continue;
				const annotation = declaration.type ?? call.typeArguments?.[0];
				if (annotation) Object.assign(props, fields(checker.getTypeAtLocation(annotation), annotation));
				else if (ts.isObjectBindingPattern(declaration.name)) {
					for (const binding of declaration.name.elements) {
						const key = binding.propertyName ?? binding.name;
						if (binding.dotDotDotToken || (!ts.isIdentifier(key) && !ts.isStringLiteral(key))) continue;
						const spec = binding.initializer ? field(checker.getTypeAtLocation(binding.name), binding, []) : { kind: 'json' };
						props[key.text] = { ...spec, optional: !!binding.initializer };
					}
				}
			}
		}
		return [name, props];
	}));
}

export function labComponents(normalizePath) {
	const id = 'virtual:loaf-lab-components';
	return {
		name: 'loaf-lab-components',
		resolveId(source) { if (source === id) return '\0' + id; },
		load(source) {
			if (source !== '\0' + id) return;
			return `export default ${JSON.stringify(readLabComponents(entrypoint, (path) => this.addWatchFile(normalizePath(path))))};`;
		}
	};
}
