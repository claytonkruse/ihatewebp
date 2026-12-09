import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	buildAllowedAnalyticsPaths,
	normalizeAllowedAnalyticsPath
} from '$lib/analyticsPaths';
import { canonicalPath } from '$lib/seoPaths';
import { recordPageview } from '$lib/server/analyticsStore';
import { TOOLS, toolForPath } from '$lib/toolRegistry';

export const prerender = false;

const allowedPaths = buildAllowedAnalyticsPaths(TOOLS.map((tool) => tool.href));

const BOT_UA =
	/(bot|spider|crawl|slurp|facebookexternalhit|preview|monitor|headless|wget|curl|python-requests)/i;

function looksLikeBot(request: Request): boolean {
	const ua = request.headers.get('user-agent') ?? '';
	if (!ua || ua.length < 12) return true;
	return BOT_UA.test(ua);
}

export const POST: RequestHandler = async ({ request }) => {
	// Soft bot filter only — UA is not stored.
	if (looksLikeBot(request)) {
		return json({ ok: true, recorded: false, reason: 'bot' });
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ ok: false, error: 'invalid_json' }, { status: 400 });
	}

	if (!body || typeof body !== 'object') {
		return json({ ok: false, error: 'invalid_body' }, { status: 400 });
	}

	const event = (body as { event?: unknown }).event;
	const pathRaw = (body as { path?: unknown }).path;

	if (event !== 'pageview') {
		return json({ ok: false, error: 'unsupported_event' }, { status: 400 });
	}

	if (typeof pathRaw !== 'string') {
		return json({ ok: false, error: 'invalid_path' }, { status: 400 });
	}

	const path = normalizeAllowedAnalyticsPath(pathRaw, allowedPaths);
	if (!path) {
		return json({ ok: false, error: 'path_not_allowed' }, { status: 400 });
	}

	const isTool = Boolean(toolForPath(canonicalPath(path)));

	try {
		await recordPageview(path, env, { isTool });
		return json({ ok: true, recorded: true });
	} catch (err) {
		console.error('[analytics/collect]', err);
		return json({ ok: false, error: 'store_failed' }, { status: 503 });
	}
};
