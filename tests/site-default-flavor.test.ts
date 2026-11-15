import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('initializes the site with a registered flavor so hydration can mount', () => {
	const layout = readFileSync('src/routes/+layout.svelte', 'utf8');
	const defaultFlavor = layout.match(/initializeFlavors\(\{ defaultFlavor: '([^']+)'/)?.[1];
	const registeredNames = [...layout.matchAll(/name:\s*'([^']+)'/g)].map((match) => match[1]);
	expect(defaultFlavor).toBeDefined();
	expect(registeredNames).toContain(defaultFlavor);
});
