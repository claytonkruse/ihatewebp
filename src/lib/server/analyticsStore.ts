/**
 * First-party aggregate counter store.
 *
 * Persists only integer counters (totals, per-path, per-day, per-tool).
 * Never stores IPs, user agents, cookies, or visitor identifiers.
 *
 * Backends (first match wins):
 * 1. Remote HTTPS counter API — ANALYTICS_STORE_URL + ANALYTICS_STORE_TOKEN
 * 2. Optional Upstash Redis REST — ANALYTICS_UPSTASH_REDIS_REST_*
 * 3. In-process memory (dev / unconfigured — not durable across instances)
 *
 * Remote API contract (see docs/analytics-store.md):
 *   POST {base}/v1/pageview  Authorization: Bearer <token>
 *        body: { path, isTool? }
 *   GET  {base}/v1/public    Authorization: Bearer <token>
 */

import {
	hasRemoteAnalyticsStoreEnv,
	hasUpstashAnalyticsStoreEnv,
	normalizeHttpsBaseUrl
} from '$lib/analyticsConfig';

const KEY_PAGEVIEWS = 'ihatewebp:analytics:pageviews';
const KEY_TOOL_VIEWS = 'ihatewebp:analytics:tool_views';
const KEY_PATH_PREFIX = 'ihatewebp:analytics:path:';
const KEY_DAY_PREFIX = 'ihatewebp:analytics:day:';
const KEY_TOOL_PREFIX = 'ihatewebp:analytics:tool:';
const KEY_UPDATED = 'ihatewebp:analytics:updated_at';

export type AnalyticsStoreEnv = {
	ANALYTICS_STORE_URL?: string;
	ANALYTICS_STORE_TOKEN?: string;
	ANALYTICS_UPSTASH_REDIS_REST_URL?: string;
	ANALYTICS_UPSTASH_REDIS_REST_TOKEN?: string;
};

export type AnalyticsStoreMode = 'remote' | 'redis' | 'memory' | 'unconfigured';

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

function remoteCredentials(env: AnalyticsStoreEnv): { url: string; token: string } | null {
	if (!hasRemoteAnalyticsStoreEnv(env)) return null;
	return {
		url: normalizeHttpsBaseUrl(env.ANALYTICS_STORE_URL),
		token: env.ANALYTICS_STORE_TOKEN!.trim()
	};
}

function redisCredentials(env: AnalyticsStoreEnv): { url: string; token: string } | null {
	if (!hasUpstashAnalyticsStoreEnv(env)) return null;
	return {
		url: normalizeHttpsBaseUrl(env.ANALYTICS_UPSTASH_REDIS_REST_URL),
		token: env.ANALYTICS_UPSTASH_REDIS_REST_TOKEN!.trim()
	};
}

export function analyticsStoreMode(env: AnalyticsStoreEnv = {}): AnalyticsStoreMode {
	if (remoteCredentials(env)) return 'remote';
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

async function recordPageviewRemote(
	env: AnalyticsStoreEnv,
	path: string,
	isTool: boolean
): Promise<void> {
	const creds = remoteCredentials(env);
	if (!creds) throw new Error('Remote store not configured');

	const res = await fetch(`${creds.url}/v1/pageview`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${creds.token}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ path, isTool })
	});

	if (!res.ok) {
		throw new Error(`Remote pageview failed (${res.status})`);
	}
}

async function readAllFromRemote(env: AnalyticsStoreEnv): Promise<{
	pageviews: number;
	toolViews: number;
	updatedAt: string | null;
	period: string;
	pathEntries: [string, number][];
	toolEntries: [string, number][];
	dayEntries: [string, number][];
}> {
	const creds = remoteCredentials(env);
	if (!creds) throw new Error('Remote store not configured');

	const res = await fetch(`${creds.url}/v1/public`, {
		method: 'GET',
		headers: {
			Authorization: `Bearer ${creds.token}`,
			Accept: 'application/json'
		}
	});

	if (!res.ok) {
		throw new Error(`Remote public stats failed (${res.status})`);
	}

	const data = (await res.json()) as Record<string, unknown>;
	const pages = Array.isArray(data.pages) ? data.pages : [];
	const tools = Array.isArray(data.tools) ? data.tools : [];
	const days = Array.isArray(data.days) ? data.days : [];

	return {
		pageviews: parseCount(data.pageviews),
		toolViews: parseCount(data.toolViews),
		updatedAt: typeof data.updatedAt === 'string' && data.updatedAt ? data.updatedAt : null,
		period: typeof data.period === 'string' && data.period ? data.period : 'all time',
		pathEntries: pages
			.map((row) => {
				if (!row || typeof row !== 'object') return null;
				const r = row as Record<string, unknown>;
				const path = typeof r.path === 'string' ? r.path : '';
				if (!path) return null;
				return [path, parseCount(r.pageviews)] as [string, number];
			})
			.filter((row): row is [string, number] => !!row),
		toolEntries: tools
			.map((row) => {
				if (!row || typeof row !== 'object') return null;
				const r = row as Record<string, unknown>;
				const path = typeof r.path === 'string' ? r.path : '';
				if (!path) return null;
				return [path, parseCount(r.pageviews)] as [string, number];
			})
			.filter((row): row is [string, number] => !!row),
		dayEntries: days
			.map((row) => {
				if (!row || typeof row !== 'object') return null;
				const r = row as Record<string, unknown>;
				const day = typeof r.day === 'string' ? r.day : '';
				if (!day) return null;
				return [day, parseCount(r.pageviews)] as [string, number];
			})
			.filter((row): row is [string, number] => !!row)
	};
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

	if (remoteCredentials(env)) {
		await recordPageviewRemote(env, path, isTool);
		return;
	}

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
	period: string;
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
		period: 'all time',
		pathEntries,
		toolEntries,
		dayEntries
	};
}

function readAllFromMemory(): {
	pageviews: number;
	toolViews: number;
	updatedAt: string | null;
	period: string;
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
		period: 'all time',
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
	const durable = mode === 'remote' || mode === 'redis';
	const raw =
		mode === 'remote'
			? await readAllFromRemote(env)
			: mode === 'redis'
				? await readAllFromRedis(env)
				: readAllFromMemory();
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
		period: raw.period,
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
