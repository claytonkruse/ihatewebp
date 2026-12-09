/**
 * First-party public analytics configuration.
 *
 * Counters are owned by this app (pageviews + tool-page views). Aggregates only —
 * no visitor IDs, cookies, or fingerprints.
 *
 * Preferred durable store: Upstash-compatible Redis REST on Clayton's VPS
 * (`ANALYTICS_UPSTASH_REDIS_REST_URL` + `ANALYTICS_UPSTASH_REDIS_REST_TOKEN`).
 * Production base: https://vps.clayk.cc/ihatewebp-analytics
 *
 * Optional alternate: ANALYTICS_STORE_URL + ANALYTICS_STORE_TOKEN (/v1 API).
 *
 * Optional public: PUBLIC_ANALYTICS_ENABLED=false disables client beacons.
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
