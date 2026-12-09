/** Pure helpers for canonical paths and sitemap URL sets. */

/** Strip query/hash; ensure a trailing slash for HTML routes. */
export function canonicalPath(pathname: string): string {
	const path = pathname.split(/[?#]/)[0] || '/';
	if (path === '/') return '/';
	return path.endsWith('/') ? path : `${path}/`;
}

/**
 * Build the sitemap path set from tool hrefs plus fixed pages.
 * Redirect-only hubs are omitted.
 */
export function collectIndexablePaths(toolHrefs: string[]): string[] {
	const paths = new Set<string>([
		'/',
		'/about/',
		'/analytics/',
		'/privacy/',
		'/contributing/',
		'/password-generators/passphrase/',
		'/password-generators/passcode/',
		'/password-generators/pin/'
	]);

	for (const href of toolHrefs) {
		const path = canonicalPath(href);
		// Hub only 301s to the passphrase tab — list the tabs instead.
		if (path === '/password-generators/') continue;
		paths.add(path);
	}

	return [...paths].sort((a, b) => a.localeCompare(b));
}
