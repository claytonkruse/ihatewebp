import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAnalyticsCollect } from '../../src/lib/server/analyticsHandlers';

export default async function handler(req: VercelRequest, res: VercelResponse) {
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		return res.status(405).json({ ok: false, error: 'method_not_allowed' });
	}

	const result = await handleAnalyticsCollect({
		userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
		body: req.body,
		env: process.env
	});

	return res.status(result.status).json(result.body);
}
