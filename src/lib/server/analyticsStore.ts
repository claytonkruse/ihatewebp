/**
 * First-party aggregate counter store.
 *
 * Persists only integer counters (totals, per-path, per-day, per-tool).
 * Never stores IPs, user agents, cookies, or visitor identifiers.
 *
 * Backends:
 * - Upstash Redis REST when REST URL + TOKEN are provided
 * - In-process memory otherwise (dev / unconfigured — not durable across instances)
 */

import { hasAnalyticsStoreEnv } from '$lib/analyticsConfig';

const KEY_PAGEVIEWS = 'ihatewebp:analytics:pageviews';
const KEY_TOOL_VIEWS = 'ihatewebp:analytics:tool_views';
const KEY_PATH_PREFIX = 'ihatewebp:analytics:path:';
const KEY_DAY_PREFIX = 'ihatewebp:analytics:day:';
const KEY_TOOL_PREFIX = 'ihatewebp:analytics:tool:';
const KEY_UPDATED = 'ihatewebp:analytics:updated_at';

export type AnalyticsStoreEnv = {
	ANALYTICS_UPSTASH_REDIS_REST_URL?: string;
	ANALYTICS_UPSTASH_REDIS_REST_TOKEN?: string;
};

export type AnalyticsStoreMode = 'redis' | 'memory' | 'unconfigured';

export type RecordPageviewOptions = {
	/** When true, also increments tool-page aggregates for this path. */
	isTool?: boolean;
};

export type PublicAnalyticsSnapshot = {
	configured: boolean;
	durable: boolean;
	mode: AnalyticsStoreMode;
	pageviews: number;
	toolViews: number;
	period: string;
	updatedAt: string | null;
	pages: { path: string; pageviews: number; name?: string }[];
	tools: { path: string; name: string; pageviews: number }[];
	days: { day: string; pageviews: number }[];
};

type MemoryStore = Map<string, string>;

const memory: MemoryStore = new Map();

function redisCredentials(env: AnalyticsStoreEnv): { url: string; token: string } | null {
	if (!hasAnalyticsStoreEnv(env)) return null;
	return {
		url: env.ANALYTICS_UPSTASH_REDIS_REST_URL!.trim().replace(/\/$/, ''),
		token: env.ANALYTICS_UPSTASH_REDIS_REST_TOKEN!.trim()
	};
}

export function analyticsStoreMode(env: AnalyticsStoreEnv = {}): AnalyticsStoreMode {
	if (redisCredentials(env)) return 'redis';
	return 'memory';
}

async function redisPipeline(env: AnalyticsStoreEnv, commands: unknown[][]): Promise<unknown[]> {
	const creds = redisCredentials(env);
	if (!creds) throw new Error('Redis not configured');

	const res = await fetch(`${creds.url}/pipeline`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${creds.token}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(commands)
	});

	if (!res.ok) {
		throw new Error(`Redis pipeline failed (${res.status})`);
	}

	const payload = (await res.json()) as { result?: unknown }[];
	return payload.map((row) => row.result);
}

function memoryIncr(key: string, by = 1): number {
	const next = (Number(memory.get(key) ?? '0') || 0) + by;
	memory.set(key, String(next));
	return next;
}

function memoryGet(key: string): string | null {
	return memory.has(key) ? (memory.get(key) as string) : null;
}

function memoryKeys(prefix: string): string[] {
	return [...memory.keys()].filter((key) => key.startsWith(prefix));
}

function utcDay(date = new Date()): string {
	return date.toISOString().slice(0, 10);
}

/** Record one pageview for an allowlisted path. Optionally also counts as a tool-page view. */
export async function recordPageview(
	path: string,
	env: AnalyticsStoreEnv = {},
	options: RecordPageviewOptions = {}
): Promise<void> {
	const day = utcDay();
	const pathKey = `${KEY_PATH_PREFIX}${path}`;
	const dayKey = `${KEY_DAY_PREFIX}${day}`;
	const isTool = Boolean(options.isTool);
	const now = new Date().toISOString();

	if (redisCredentials(env)) {
		const commands: unknown[][] = [
			['INCR', KEY_PAGEVIEWS],
			['INCR', pathKey],
			['INCR', dayKey],
			['SET', KEY_UPDATED, now]
		];
		if (isTool) {
			commands.push(['INCR', KEY_TOOL_VIEWS], ['INCR', `${KEY_TOOL_PREFIX}${path}`]);
		}
		await redisPipeline(env, commands);
		return;
	}

	memoryIncr(KEY_PAGEVIEWS);
	memoryIncr(pathKey);
	memoryIncr(dayKey);
	memory.set(KEY_UPDATED, now);
	if (isTool) {
		memoryIncr(KEY_TOOL_VIEWS);
		memoryIncr(`${KEY_TOOL_PREFIX}${path}`);
	}
}

function parseCount(value: unknown): number {
	const n = typeof value === 'number' ? value : Number(value ?? 0);
	return Number.isFinite(n) ? n : 0;
}

async function readAllFromRedis(env: AnalyticsStoreEnv): Promise<{
	pageviews: number;
	toolViews: number;
	updatedAt: string | null;
	pathEntries: [string, number][];
	toolEntries: [string, number][];
	dayEntries: [string, number][];
}> {
	const [pageviews, toolViews, updatedAt, pathKeys, toolKeys, dayKeys] = await redisPipeline(env, [
		['GET', KEY_PAGEVIEWS],
		['GET', KEY_TOOL_VIEWS],
		['GET', KEY_UPDATED],
		['KEYS', `${KEY_PATH_PREFIX}*`],
		['KEYS', `${KEY_TOOL_PREFIX}*`],
		['KEYS', `${KEY_DAY_PREFIX}*`]
	]);

	const pathKeyList = Array.isArray(pathKeys) ? (pathKeys as string[]) : [];
	const toolKeyList = Array.isArray(toolKeys) ? (toolKeys as string[]) : [];
	const dayKeyList = Array.isArray(dayKeys) ? (dayKeys as string[]) : [];

	const getCommands = [...pathKeyList, ...toolKeyList, ...dayKeyList].map((key) => ['GET', key]);
	const values = getCommands.length ? await redisPipeline(env, getCommands) : [];

	const pathEntries: [string, number][] = pathKeyList.map((key, i) => [
		key.slice(KEY_PATH_PREFIX.length),
		parseCount(values[i])
	]);
	const toolOffset = pathKeyList.length;
	const toolEntries: [string, number][] = toolKeyList.map((key, i) => [
		key.slice(KEY_TOOL_PREFIX.length),
		parseCount(values[toolOffset + i])
	]);
	const dayOffset = toolOffset + toolKeyList.length;
	const dayEntries: [string, number][] = dayKeyList.map((key, i) => [
		key.slice(KEY_DAY_PREFIX.length),
		parseCount(values[dayOffset + i])
	]);

	return {
		pageviews: parseCount(pageviews),
		toolViews: parseCount(toolViews),
		updatedAt: typeof updatedAt === 'string' && updatedAt ? updatedAt : null,
		pathEntries,
		toolEntries,
		dayEntries
	};
}

function readAllFromMemory(): {
	pageviews: number;
	toolViews: number;
	updatedAt: string | null;
	pathEntries: [string, number][];
	toolEntries: [string, number][];
	dayEntries: [string, number][];
} {
	const pathEntries = memoryKeys(KEY_PATH_PREFIX).map(
		(key) => [key.slice(KEY_PATH_PREFIX.length), parseCount(memoryGet(key))] as [string, number]
	);
	const toolEntries = memoryKeys(KEY_TOOL_PREFIX).map(
		(key) => [key.slice(KEY_TOOL_PREFIX.length), parseCount(memoryGet(key))] as [string, number]
	);
	const dayEntries = memoryKeys(KEY_DAY_PREFIX).map(
		(key) => [key.slice(KEY_DAY_PREFIX.length), parseCount(memoryGet(key))] as [string, number]
	);

	return {
		pageviews: parseCount(memoryGet(KEY_PAGEVIEWS)),
		toolViews: parseCount(memoryGet(KEY_TOOL_VIEWS)),
		updatedAt: memoryGet(KEY_UPDATED),
		pathEntries,
		toolEntries,
		dayEntries
	};
}

export type SnapshotOptions = {
	/** Resolve a display name for a tool path (optional). */
	nameForPath?: (path: string) => string | null | undefined;
};

/** Public aggregate snapshot for /analytics/ and GET /api/analytics/public. */
export async function getPublicAnalyticsSnapshot(
	env: AnalyticsStoreEnv = {},
	options: SnapshotOptions = {}
): Promise<PublicAnalyticsSnapshot> {
	const mode = analyticsStoreMode(env);
	const durable = mode === 'redis';
	const raw = durable ? await readAllFromRedis(env) : readAllFromMemory();
	const nameForPath = options.nameForPath ?? (() => null);

	const pages = raw.pathEntries
		.map(([path, pageviews]) => ({
			path,
			pageviews,
			name: nameForPath(path) ?? undefined
		}))
		.sort((a, b) => b.pageviews - a.pageviews)
		.slice(0, 15);

	const tools = raw.toolEntries
		.map(([path, pageviews]) => ({
			path,
			name: nameForPath(path) ?? path,
			pageviews
		}))
		.sort((a, b) => b.pageviews - a.pageviews)
		.slice(0, 15);

	const days = raw.dayEntries
		.map(([day, pageviews]) => ({ day, pageviews }))
		.sort((a, b) => a.day.localeCompare(b.day))
		.slice(-30);

	return {
		configured: true,
		durable,
		mode,
		pageviews: raw.pageviews,
		toolViews: raw.toolViews,
		period: 'all time',
		updatedAt: raw.updatedAt,
		pages,
		tools,
		days
	};
}

/** Test helper — clears the in-memory backend. */
export function resetMemoryAnalyticsStore(): void {
	memory.clear();
}
