import { describe, expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import ts from 'typescript';
import { themeSetup } from '../src/lib/site/theme-setup';

const draft = {
	name: 'Quiet </script> room',
	description: 'A custom reading room',
	iconPath: '/my-icon.png',
	isDark: true,
	cssVariables: {
		'--loaf-surface': '#123456',
		'--loaf-text': '#abcdef',
		'--loaf-accent': '#765432'
	}
};

describe('generated theme setup', () => {
	it.each([false, true])('emits a composable new project with navbar=%s', (navbar) => {
		const steps = themeSetup(draft, true, navbar);
		const registration = steps.find((step) => step.title === 'Register your flavor')!.code;
		const layout = steps.find((step) => step.title === 'Add the app shell')!.code;
		const definition = registration.match(/registerFlavor\(([\s\S]*?)\);/)![1];
		expect(JSON.parse(definition)).toEqual(draft);
		expect(registration).toContain('initializeFlavors({ defaultFlavor:');
		expect(registration).toContain('flavor.set(');
		expect(registration).not.toContain('</script>');
		expect(layout.includes('<Navbar')).toBe(navbar);
		expect(layout.includes(', Navbar, NavTab')).toBe(navbar);
		expect(layout).toContain('onMount(initializeTheme)');
		expect(layout).toContain('@ciabi/loafkit-ui/app.css');
		for (const step of steps.filter((item) => item.language === 'svelte')) {
			expect(() => compile(step.code, { generate: 'client' })).not.toThrow();
		}
		expect(ts.transpileModule(registration, { reportDiagnostics: true }).diagnostics).toEqual([]);
	});
	it('keeps existing-project instructions focused on integration', () => {
		const steps = themeSetup(draft, false, false);
		expect(steps.some((step) => step.code.includes('npx sv'))).toBe(false);
		expect(steps.find((step) => step.title === 'Initialize in your layout')?.text).toContain(
			'Merge'
		);
	});
});
