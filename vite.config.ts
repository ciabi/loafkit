import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		conditions: ['browser']
	},
	plugins: [sveltekit()],
	test: {
		include: ['tests/**/*.test.ts'],
		maxWorkers: 2,
		environment: 'jsdom',
		setupFiles: ['./tests/setup.ts']
	},
	server: {
		hmr: true // Disables hot module replacement completely
	}
});
