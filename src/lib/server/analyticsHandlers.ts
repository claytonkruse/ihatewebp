/**
 * Framework-agnostic handlers for first-party analytics collect/public.
 * Used by Vercel `/api` routes and local Vite middleware.
 */

import {
	buildAllowedAnalyticsPaths,
	normalizeAllowedAnalyticsPath
} from '../analyticsPaths';
import { TOOL_HREFS } from '../toolHrefs';
import {
	getPublicAnalyticsSnapshot,
	recordPageview,
	type AnalyticsStoreEnv
} from './analyticsStore';

const FIXED_NON_TOOL = new Set([
	'/',
	'/about/',
	'/analytics/',
	'/privacy/',
	'/contributing/',
	'/password-generators/passphrase/',
	'/password-generators/passcode/',
	'/password-generators/pin/'
]);

const allowedPaths = buildAllowedAnalyticsPaths([...TOOL_HREFS]);
const toolPaths = new Set([...allowedPaths].filter((path) => !FIXED_NON_TOOL.has(path)));

const BOT_UA =
	/(bot|spider|crawl|slurp|facebookexternalhit|preview|monitor|headless|wget|curl|python-requests)/i;

export type JsonResult = { status: number; body: Record<string, unknown> };

function looksLikeBot(userAgent: string | null | undefined): boolean {
	const ua = userAgent ?? '';
	if (!ua || ua.length < 12) return true;
	return BOT_UA.test(ua);
}

function storeEnvFromProcess(env: NodeJS.ProcessEnv | AnalyticsStoreEnv): AnalyticsStoreEnv {
	return {
		ANALYTICS_STORE_URL: env.ANALYTICS_STORE_URL,
		ANALYTICS_STORE_TOKEN: env.ANALYTICS_STORE_TOKEN,
		ANALYTICS_UPSTASH_REDIS_REST_URL: env.ANALYTICS_UPSTASH_REDIS_REST_URL,
		ANALYTICS_UPSTASH_REDIS_REST_TOKEN: env.ANALYTICS_UPSTASH_REDIS_REST_TOKEN
	};
}

export async function handleAnalyticsCollect(options: {
	userAgent?: string | null;
	body: unknown;
	env?: NodeJS.ProcessEnv | AnalyticsStoreEnv;
}): Promise<JsonResult> {
	if (looksLikeBot(options.userAgent)) {
		return { status: 200, body: { ok: true, recorded: false, reason: 'bot' } };
	}

	const body = options.body;
	if (!body || typeof body !== 'object') {
		return { status: 400, body: { ok: false, error: 'invalid_body' } };
	}

	const event = (body as { event?: unknown }).event;
	const pathRaw = (body as { path?: unknown }).path;

	if (event !== 'pageview') {
		return { status: 400, body: { ok: false, error: 'unsupported_event' } };
	}
	if (typeof pathRaw !== 'string') {
		return { status: 400, body: { ok: false, error: 'invalid_path' } };
	}

	const path = normalizeAllowedAnalyticsPath(pathRaw, allowedPaths);
	if (!path) {
		return { status: 400, body: { ok: false, error: 'path_not_allowed' } };
	}

	try {
		await recordPageview(path, storeEnvFromProcess(options.env ?? process.env), {
			isTool: toolPaths.has(path)
		});
		return { status: 200, body: { ok: true, recorded: true } };
	} catch (err) {
		console.error('[analytics/collect]', err);
		return { status: 503, body: { ok: false, error: 'store_failed' } };
	}
}

export async function handleAnalyticsPublic(options?: {
	env?: NodeJS.ProcessEnv | AnalyticsStoreEnv;
}): Promise<JsonResult> {
	try {
		const snapshot = await getPublicAnalyticsSnapshot(
			storeEnvFromProcess(options?.env ?? process.env)
		);
		return { status: 200, body: snapshot };
	} catch (err) {
		console.error('[analytics/public]', err);
		return {
			status: 503,
			body: {
				configured: false,
				durable: false,
				mode: 'unconfigured',
				pageviews: 0,
				toolViews: 0,
				period: 'all time',
				updatedAt: null,
				pages: [],
				tools: [],
				days: [],
				error: 'store_unavailable'
			}
		};
	}
}
