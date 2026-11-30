import { expect, it, vi } from 'vitest';

it('imports without a document and gives an explicit browser-only call error', async () => {
	vi.stubGlobal('document', undefined);
	try {
		const { createDialog, killDialog } = await import('../src/lib/state/dialogs');
		expect(() => killDialog()).not.toThrow();
		expect(() => createDialog({ id: 'server', type: 'small' })).toThrow('browser-only');
	} finally {
		vi.unstubAllGlobals();
	}
});
