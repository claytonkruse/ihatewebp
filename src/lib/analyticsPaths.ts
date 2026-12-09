/**
 * Path validation for first-party analytics beacons.
 * Only allow known site paths so the counter cannot be used as an open spam sink.
 */

import { canonicalPath, collectIndexablePaths } from '$lib/seoPaths';

/** Build the allowlist from tool hrefs plus fixed pages (see `collectIndexablePaths`). */
export function buildAllowedAnalyticsPaths(toolHrefs: string[]): Set<string> {
	return new Set(collectIndexablePaths(toolHrefs));
}

/** Normalize and accept a path only if it is in the provided allowlist. */
export function normalizeAllowedAnalyticsPath(
	raw: string | undefined,
	allowed: Set<string>
): string | null {
	if (!raw || typeof raw !== 'string') return null;
	const trimmed = raw.trim();
	if (!trimmed.startsWith('/') || trimmed.includes('://') || trimmed.length > 200) return null;

	const path = canonicalPath(trimmed);
	if (/[^\w\-./~%]/.test(path)) return null;
	return allowed.has(path) ? path : null;
}
