import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compile as markdown } from 'mdsvex';
import { compile as svelte } from 'svelte/compiler';
import { codeFence, documentHeadings, usageCodegroups } from '../scripts/docs-markdown.mjs';

const options = {
	remarkPlugins: [documentHeadings, usageCodegroups],
	highlight: { highlighter: codeFence }
};

test('adjacent usage fences render one Codegroup and leave ordinary fences alone', async () => {
	const source = [
		'## usage', '',
		'```svelte shorthand', '<script>let value = $state(0);</script>', '<Card title="test" />', '```', '',
		'```svelte composed', '<Card><CardTitle>{value}</CardTitle></Card>', '```', '',
		'```svelte', '<Card />', '```'
	].join('\n');
	const { code, data } = await markdown(source, options);

	assert.equal(code.match(/<Codegroup entries=/g)?.length, 1);
	assert.equal(code.match(/<Codeblock code=/g)?.length, 1);
	assert.match(code, /"label":"shorthand".*"label":"composed"/);
	assert.match(code, /\\u003c\/script\\u003e/);
	assert.match(code, /\\u007bvalue\\u007d/);
	assert.deepEqual(data.fm.headings, [{ id: 'usage', text: 'usage', depth: 2 }]);
	svelte(code, { filename: 'usage.svx' });
});

test('unpaired usage fences still render as ordinary code', async () => {
	const { code } = await markdown('```svelte shorthand\n<Card />\n```', options);
	assert.match(code, /<Codeblock /);
	assert.doesNotMatch(code, /<Codegroup /);
});
