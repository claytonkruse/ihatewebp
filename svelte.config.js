import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// Static pages for Vercel Output Directory `build/`. Analytics APIs live in
		// top-level `/api` (Vercel serverless) plus Vite middleware for local `vite dev`.
		adapter: adapter(),
		prerender: {
			handleHttpError: ({ path, message }) => {
				// `/api/*` is served by Vercel functions / Vite middleware, not the static crawl.
				if (path.startsWith('/api/')) return;
				throw new Error(message);
			}
		}
	}
};

export default config;
