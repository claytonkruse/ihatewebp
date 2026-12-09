import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { canonicalPath } from '$lib/seoPaths';
import { getPublicAnalyticsSnapshot } from '$lib/server/analyticsStore';
import { toolForPath } from '$lib/toolRegistry';

export const prerender = false;

export const GET: RequestHandler = async () => {
	try {
		const snapshot = await getPublicAnalyticsSnapshot(env, {
			nameForPath: (path) => toolForPath(canonicalPath(path))?.name ?? null
		});
		return json(snapshot, {
			headers: {
				// Short cache so the public page feels live without hammering Redis.
				'Cache-Control': 'public, max-age=30, stale-while-revalidate=60'
			}
		});
	} catch (err) {
		console.error('[analytics/public]', err);
		return json(
			{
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
			},
			{ status: 503 }
		);
	}
};
