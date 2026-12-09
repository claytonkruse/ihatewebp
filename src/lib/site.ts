/** Canonical public origin and SEO helpers for the static site. */

export { canonicalPath } from '$lib/seoPaths';

export const SITE_URL = 'https://ihatewebp.com';
export const SITE_NAME = 'iHATEWebP';
export const GITHUB_URL = 'https://github.com/claytonkruse/ihatewebp';
export const DEFAULT_DESCRIPTION =
	'A free, private toolbox of browser tools: convert WebP to PNG, compress and edit images, PDFs, video, GIFs and more. Nothing leaves your browser.';

/** Absolute URL for a site path (always trailing-slash for pages). */
export function absoluteUrl(path: string): string {
	if (/^https?:\/\//i.test(path)) return path;
	const normalized = path.startsWith('/') ? path : `/${path}`;
	return `${SITE_URL}${normalized}`;
}
