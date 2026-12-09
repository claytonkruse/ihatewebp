import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// Pages stay prerendered; first-party analytics API routes run as Vercel functions.
		// Pure adapter-static cannot persist shared counters (no writable backend).
		adapter: adapter()
	}
};

export default config;
