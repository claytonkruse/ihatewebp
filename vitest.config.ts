import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
	test: {
		environment: 'happy-dom',
		include: ['src/**/*.{test,spec}.ts', 'tests/**/*.{test,spec}.ts']
	},
	resolve: {
		alias: {
			$lib: path.resolve('./src/lib')
		}
	}
});
