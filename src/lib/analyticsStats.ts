/**
 * Display helpers + client fetch for the first-party public analytics snapshot.
 */

export type PublicAnalyticsBreakdown = {
	path?: string;
	name?: string;
	pageviews: number;
};

export type PublicAnalyticsDay = {
	day: string;
	pageviews: number;
};

export type PublicAnalyticsStats = {
	configured: boolean;
	durable: boolean;
	mode: 'remote' | 'redis' | 'memory' | 'unconfigured';
	pageviews: number;
	toolViews: number;
	period: string;
	updatedAt: string | null;
	pages: PublicAnalyticsBreakdown[];
	tools: PublicAnalyticsBreakdown[];
	days: PublicAnalyticsDay[];
	error?: string;
};

export function emptyPublicAnalyticsStats(): PublicAnalyticsStats {
	return {
		configured: false,
		durable: false,
		mode: 'unconfigured',
		pageviews: 0,
		toolViews: 0,
		period: 'all time',
		updatedAt: null,
		pages: [],
		tools: [],
		days: []
	};
}

export function normalizePublicAnalyticsStats(raw: unknown): PublicAnalyticsStats {
	if (!raw || typeof raw !== 'object') return emptyPublicAnalyticsStats();
	const data = raw as Record<string, unknown>;

	const pages = Array.isArray(data.pages)
		? data.pages
				.map((row) => {
					if (!row || typeof row !== 'object') return null;
					const r = row as Record<string, unknown>;
					const pageviews = Number(r.pageviews ?? 0);
					if (!Number.isFinite(pageviews)) return null;
					return {
						path: typeof r.path === 'string' ? r.path : undefined,
						name: typeof r.name === 'string' ? r.name : undefined,
						pageviews
					};
				})
				.filter((row): row is PublicAnalyticsBreakdown => !!row)
		: [];

	const tools = Array.isArray(data.tools)
		? data.tools
				.map((row) => {
					if (!row || typeof row !== 'object') return null;
					const r = row as Record<string, unknown>;
					const pageviews = Number(r.pageviews ?? 0);
					if (!Number.isFinite(pageviews)) return null;
					return {
						path: typeof r.path === 'string' ? r.path : undefined,
						name: typeof r.name === 'string' ? r.name : undefined,
						pageviews
					};
				})
				.filter((row): row is PublicAnalyticsBreakdown => !!row)
		: [];

	const days = Array.isArray(data.days)
		? data.days
				.map((row) => {
					if (!row || typeof row !== 'object') return null;
					const r = row as Record<string, unknown>;
					const day = typeof r.day === 'string' ? r.day : '';
					const pageviews = Number(r.pageviews ?? 0);
					if (!day || !Number.isFinite(pageviews)) return null;
					return { day, pageviews };
				})
				.filter((row): row is PublicAnalyticsDay => !!row)
		: [];

	const mode =
		data.mode === 'remote' ||
		data.mode === 'redis' ||
		data.mode === 'memory' ||
		data.mode === 'unconfigured'
			? data.mode
			: 'unconfigured';

	return {
		configured: Boolean(data.configured),
		durable: Boolean(data.durable),
		mode,
		pageviews: Number.isFinite(Number(data.pageviews)) ? Number(data.pageviews) : 0,
		toolViews: Number.isFinite(Number(data.toolViews)) ? Number(data.toolViews) : 0,
		period: typeof data.period === 'string' ? data.period : 'all time',
		updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
		pages,
		tools,
		days,
		error: typeof data.error === 'string' ? data.error : undefined
	};
}

export function formatMetricNumber(value: number | undefined): string {
	if (value === undefined) return '—';
	return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export async function loadPublicAnalyticsStats(
	fetchImpl: typeof fetch = fetch
): Promise<PublicAnalyticsStats> {
	const res = await fetchImpl('/api/analytics/public');
	const payload = await res.json().catch(() => null);
	const stats = normalizePublicAnalyticsStats(payload);
	if (!res.ok && !stats.error) {
		stats.error = `http_${res.status}`;
	}
	return stats;
}
