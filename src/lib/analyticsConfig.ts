/**
 * Optional public analytics dashboard helpers.
 *
 * Bind at build/host time (Vercel env / Cursor app secrets). Do not commit real
 * share URLs or site IDs — the site owner owns the analytics account.
 *
 * Env vars (documented in `.env.example`):
 * - PUBLIC_ANALYTICS_DASHBOARD_URL — https share/embed URL (Plausible, Fathom, …)
 * - PUBLIC_ANALYTICS_PROVIDER — short label shown on /analytics/ (e.g. "Plausible")
 */

/** Absolute https URL for an iframe-able public analytics share page, if valid. */
export function normalizeAnalyticsDashboardUrl(raw: string | undefined): string {
	const url = raw?.trim() ?? '';
	if (!url) return '';
	try {
		const parsed = new URL(url);
		if (parsed.protocol !== 'https:') return '';
		return parsed.toString();
	} catch {
		return '';
	}
}

/** Human label for the configured provider. */
export function normalizeAnalyticsProviderLabel(raw: string | undefined): string {
	return raw?.trim() ?? '';
}
