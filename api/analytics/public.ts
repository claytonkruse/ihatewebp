import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAnalyticsPublic } from '../../src/lib/server/analyticsHandlers';

export default async function handler(req: VercelRequest, res: VercelResponse) {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		return res.status(405).json({ ok: false, error: 'method_not_allowed' });
	}

	const result = await handleAnalyticsPublic({ env: process.env });
	res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
	return res.status(result.status).json(result.body);
}
