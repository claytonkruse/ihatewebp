/**
 * First-party public analytics configuration.
 *
 * Counters are owned by this app (pageviews + tool-page views). Aggregates only —
 * no visitor IDs, cookies, or fingerprints. Durable storage needs a small Redis
 * REST backend (Upstash) because a pure static host cannot share writeable state.
 *
 * Server env (Vercel / hosting secrets — never PUBLIC_):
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

/** True when Redis REST credentials are present (server-only). */
export function hasAnalyticsStoreEnv(env: {
	ANALYTICS_UPSTASH_REDIS_REST_URL?: string;
	ANALYTICS_UPSTASH_REDIS_REST_TOKEN?: string;
}): boolean {
	const url = env.ANALYTICS_UPSTASH_REDIS_REST_URL?.trim() ?? '';
	const token = env.ANALYTICS_UPSTASH_REDIS_REST_TOKEN?.trim() ?? '';
	if (!url || !token) return false;
	try {
		const parsed = new URL(url);
		return parsed.protocol === 'https:';
	} catch {
		return false;
	}
}
