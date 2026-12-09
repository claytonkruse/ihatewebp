/**
 * First-party public analytics configuration.
 *
 * Counters are owned by this app (pageviews + tool-page views). Aggregates only —
 * no visitor IDs, cookies, or fingerprints.
 *
 * Durable storage (preferred): a small first-party HTTPS counter service
 * (e.g. on Clayton's VPS) that the Vercel app POSTs/GETs with a shared token.
 *
 * Server env (Vercel / hosting secrets — never PUBLIC_):
 * - ANALYTICS_STORE_URL — https base URL of the counter service
 * - ANALYTICS_STORE_TOKEN — bearer token for that service
 *
 * Optional fallback (not required):
 * - ANALYTICS_UPSTASH_REDIS_REST_URL
 * - ANALYTICS_UPSTASH_REDIS_REST_TOKEN
 *
 * Optional public:
 * - PUBLIC_ANALYTICS_ENABLED — set to "false" to disable client beacons
 */

export type AnalyticsPublicConfig = {
	/** Client may send pageview beacons. */
	collectEnabled: boolean;
};

export function resolveAnalyticsPublicConfig(env: {
	PUBLIC_ANALYTICS_ENABLED?: string;
}): AnalyticsPublicConfig {
	const raw = env.PUBLIC_ANALYTICS_ENABLED?.trim().toLowerCase();
	// Default on: beacons are harmless no-ops when the store is unconfigured.
	const collectEnabled = raw !== '0' && raw !== 'false' && raw !== 'off';
	return { collectEnabled };
}

/** Absolute https URL, or empty if invalid. */
export function normalizeHttpsBaseUrl(raw: string | undefined): string {
	const url = raw?.trim() ?? '';
	if (!url) return '';
	try {
		const parsed = new URL(url);
		if (parsed.protocol !== 'https:') return '';
		// Drop trailing slash for stable joins.
		return parsed.toString().replace(/\/$/, '');
	} catch {
		return '';
	}
}

/** Preferred durable store: generic HTTPS counter API. */
export function hasRemoteAnalyticsStoreEnv(env: {
	ANALYTICS_STORE_URL?: string;
	ANALYTICS_STORE_TOKEN?: string;
}): boolean {
	const url = normalizeHttpsBaseUrl(env.ANALYTICS_STORE_URL);
	const token = env.ANALYTICS_STORE_TOKEN?.trim() ?? '';
	return url.length > 0 && token.length > 0;
}

/** Optional Upstash Redis REST fallback. */
export function hasUpstashAnalyticsStoreEnv(env: {
	ANALYTICS_UPSTASH_REDIS_REST_URL?: string;
	ANALYTICS_UPSTASH_REDIS_REST_TOKEN?: string;
}): boolean {
	const url = normalizeHttpsBaseUrl(env.ANALYTICS_UPSTASH_REDIS_REST_URL);
	const token = env.ANALYTICS_UPSTASH_REDIS_REST_TOKEN?.trim() ?? '';
	return url.length > 0 && token.length > 0;
}

/** True when any durable backend credentials are present. */
export function hasAnalyticsStoreEnv(env: {
	ANALYTICS_STORE_URL?: string;
	ANALYTICS_STORE_TOKEN?: string;
	ANALYTICS_UPSTASH_REDIS_REST_URL?: string;
	ANALYTICS_UPSTASH_REDIS_REST_TOKEN?: string;
}): boolean {
	return hasRemoteAnalyticsStoreEnv(env) || hasUpstashAnalyticsStoreEnv(env);
}
