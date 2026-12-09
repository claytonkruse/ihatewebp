/**
 * Shared Upstash-compatible Redis REST helpers for Vercel /api functions.
 * CommonJS so it works with the repo's "type": "module" package and Vercel's Node builder.
 * Aggregates only — no IP/UA storage.
 */

const KEY_PAGEVIEWS = 'ihatewebp:analytics:pageviews';
const KEY_TOOL_VIEWS = 'ihatewebp:analytics:tool_views';
const KEY_PATH_PREFIX = 'ihatewebp:analytics:path:';
const KEY_DAY_PREFIX = 'ihatewebp:analytics:day:';
const KEY_TOOL_PREFIX = 'ihatewebp:analytics:tool:';
const KEY_UPDATED = 'ihatewebp:analytics:updated_at';

/** @type {Map<string, string>} */
const memory = new Map();

function normalizeHttpsBase(raw) {
	const url = (raw || '').trim();
	if (!url) return '';
	try {
		const parsed = new URL(url);
		if (parsed.protocol !== 'https:') return '';
		return parsed.toString().replace(/\/$/, '');
	} catch {
		return '';
	}
}

function redisCreds() {
	const url = normalizeHttpsBase(process.env.ANALYTICS_UPSTASH_REDIS_REST_URL);
	const token = (process.env.ANALYTICS_UPSTASH_REDIS_REST_TOKEN || '').trim();
	if (!url || !token) return null;
	return { url, token };
}

function parseCount(value) {
	const n = typeof value === 'number' ? value : Number(value ?? 0);
	return Number.isFinite(n) ? n : 0;
}

function memoryIncr(key) {
	const next = (Number(memory.get(key) || '0') || 0) + 1;
	memory.set(key, String(next));
	return next;
}

async function redisPipeline(commands) {
	const creds = redisCreds();
	if (!creds) throw new Error('Redis not configured');
	const res = await fetch(`${creds.url}/pipeline`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${creds.token}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(commands)
	});
	if (!res.ok) throw new Error(`Redis pipeline failed (${res.status})`);
	const payload = await res.json();
	return payload.map((row) => row.result);
}

function utcDay() {
	return new Date().toISOString().slice(0, 10);
}

/**
 * @param {string} path
 * @param {boolean} isTool
 */
async function recordPageview(path, isTool) {
	const day = utcDay();
	const pathKey = `${KEY_PATH_PREFIX}${path}`;
	const dayKey = `${KEY_DAY_PREFIX}${day}`;
	const now = new Date().toISOString();

	if (redisCreds()) {
		/** @type {unknown[][]} */
		const commands = [
			['INCR', KEY_PAGEVIEWS],
			['INCR', pathKey],
			['INCR', dayKey],
			['SET', KEY_UPDATED, now]
		];
		if (isTool) {
			commands.push(['INCR', KEY_TOOL_VIEWS], ['INCR', `${KEY_TOOL_PREFIX}${path}`]);
		}
		await redisPipeline(commands);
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

async function readAll() {
	const durable = Boolean(redisCreds());
	if (durable) {
		const [pageviews, toolViews, updatedAt, pathKeys, toolKeys, dayKeys] = await redisPipeline([
			['GET', KEY_PAGEVIEWS],
			['GET', KEY_TOOL_VIEWS],
			['GET', KEY_UPDATED],
			['KEYS', `${KEY_PATH_PREFIX}*`],
			['KEYS', `${KEY_TOOL_PREFIX}*`],
			['KEYS', `${KEY_DAY_PREFIX}*`]
		]);
		const pathKeyList = Array.isArray(pathKeys) ? pathKeys : [];
		const toolKeyList = Array.isArray(toolKeys) ? toolKeys : [];
		const dayKeyList = Array.isArray(dayKeys) ? dayKeys : [];
		const getCommands = [...pathKeyList, ...toolKeyList, ...dayKeyList].map((key) => ['GET', key]);
		const values = getCommands.length ? await redisPipeline(getCommands) : [];

		return {
			durable: true,
			mode: 'redis',
			pageviews: parseCount(pageviews),
			toolViews: parseCount(toolViews),
			updatedAt: typeof updatedAt === 'string' && updatedAt ? updatedAt : null,
			pathEntries: pathKeyList.map((key, i) => [key.slice(KEY_PATH_PREFIX.length), parseCount(values[i])]),
			toolEntries: toolKeyList.map((key, i) => [
				key.slice(KEY_TOOL_PREFIX.length),
				parseCount(values[pathKeyList.length + i])
			]),
			dayEntries: dayKeyList.map((key, i) => [
				key.slice(KEY_DAY_PREFIX.length),
				parseCount(values[pathKeyList.length + toolKeyList.length + i])
			])
		};
	}

	const pathEntries = [...memory.keys()]
		.filter((k) => k.startsWith(KEY_PATH_PREFIX))
		.map((k) => [k.slice(KEY_PATH_PREFIX.length), parseCount(memory.get(k))]);
	const toolEntries = [...memory.keys()]
		.filter((k) => k.startsWith(KEY_TOOL_PREFIX))
		.map((k) => [k.slice(KEY_TOOL_PREFIX.length), parseCount(memory.get(k))]);
	const dayEntries = [...memory.keys()]
		.filter((k) => k.startsWith(KEY_DAY_PREFIX))
		.map((k) => [k.slice(KEY_DAY_PREFIX.length), parseCount(memory.get(k))]);

	return {
		durable: false,
		mode: 'memory',
		pageviews: parseCount(memory.get(KEY_PAGEVIEWS)),
		toolViews: parseCount(memory.get(KEY_TOOL_VIEWS)),
		updatedAt: memory.get(KEY_UPDATED) || null,
		pathEntries,
		toolEntries,
		dayEntries
	};
}

module.exports = {
	recordPageview,
	async getPublicSnapshot() {
		const raw = await readAll();
		const pages = raw.pathEntries
			.map(([path, pageviews]) => ({ path, pageviews }))
			.sort((a, b) => b.pageviews - a.pageviews)
			.slice(0, 15);
		const tools = raw.toolEntries
			.map(([path, pageviews]) => ({ path, name: path, pageviews }))
			.sort((a, b) => b.pageviews - a.pageviews)
			.slice(0, 15);
		const days = raw.dayEntries
			.map(([day, pageviews]) => ({ day, pageviews }))
			.sort((a, b) => a.day.localeCompare(b.day))
			.slice(-30);

		return {
			configured: true,
			durable: raw.durable,
			mode: raw.mode,
			pageviews: raw.pageviews,
			toolViews: raw.toolViews,
			period: 'all time',
			updatedAt: raw.updatedAt,
			pages,
			tools,
			days
		};
	}
};
