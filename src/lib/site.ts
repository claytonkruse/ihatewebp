/** Canonical public origin and SEO helpers for the static site. */

import { TOOLS } from '$lib/toolRegistry';
import { canonicalPath, collectIndexablePaths } from '$lib/seoPaths';

export { canonicalPath } from '$lib/seoPaths';

export const SITE_URL = 'https://ihatewebp.com';
export const SITE_NAME = 'iHATEWebP';
export const DEFAULT_DESCRIPTION =
	'A free, private toolbox of browser tools: convert WebP to PNG, compress and edit images, PDFs, video, GIFs and more. Nothing leaves your browser.';

/** Absolute URL for a site path (always trailing-slash for pages). */
export function absoluteUrl(path: string): string {
	if (/^https?:\/\//i.test(path)) return path;
	const normalized = path.startsWith('/') ? path : `/${path}`;
	return `${SITE_URL}${normalized}`;
}

/**
 * Every URL that should appear in the sitemap.
 * Redirect-only hubs (password-generators index, convert aliases) are omitted.
 */
export function indexablePaths(): string[] {
	return collectIndexablePaths(TOOLS.map((tool) => tool.href));
}
