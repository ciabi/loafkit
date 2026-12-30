// MDsveX runs this after frontmatter parsing, so the index and rendered headings share IDs.
export function documentHeadings() {
	return (tree, file) => {
		const headings = [];
		const seen = new Map();
		const textOf = (node) => node.value ?? (node.children ?? []).map(textOf).join('');
		const walk = (node) => {
			if (node.type === 'heading') {
				const text = textOf(node);
				const base =
					text
						.toLowerCase()
						.normalize('NFKD')
						.replace(/[^\p{L}\p{N}\s-]/gu, '')
						.trim()
						.replace(/\s+/g, '-') || 'section';
				const count = seen.get(base) ?? 0;
				seen.set(base, count + 1);
				const id = count ? `${base}-${count}` : base;
				node.data = { ...node.data, hProperties: { id } };
				headings.push({ id, text, depth: node.depth });
				node.children = [
					{
						type: 'link',
						url: `#${id}`,
						data: { hProperties: { className: ['heading-permalink'] } },
						children: node.children
					}
				];
				return;
			}
			for (const child of node.children ?? []) walk(child);
		};
		walk(tree);
		file.data.fm = { ...file.data.fm, headings };
	};
}

const expression = (value) =>
	JSON.stringify(value)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/\{/g, '\\u007b')
		.replace(/\}/g, '\\u007d');

export function usageCodegroups() {
	return (tree) => {
		const isFence = (node, label) => node?.type === 'code' && node.lang === 'svelte' && node.meta === label;
		for (let index = 0; index < tree.children.length - 1; index++) {
			const [shorthand, composed] = tree.children.slice(index, index + 2);
			if (!isFence(shorthand, 'shorthand') || !isFence(composed, 'composed')) continue;

			const entries = [shorthand, composed].map(({ meta, lang, value }) =>
				`{"label":${expression(meta)},"language":${expression(lang)},"code":${expression(value)}}`
			);
			tree.children.splice(index, 2, {
				type: 'html',
				value: `<Codegroup entries={[${entries.join(',')}]} aria-label="Usage examples" />`
			});
		}
	};
}

/** @param {string} code @param {string | null} [language] */
export function codeFence(code, language = 'plaintext') {
	language ||= 'plaintext';
	return `<Codeblock code={${expression(code)}} language={${expression(language)}} title={${expression(language || 'code')}} />`;
}
