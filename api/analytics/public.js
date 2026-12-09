const { getPublicSnapshot } = require('./_store.cjs');

module.exports = async function handler(req, res) {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		return res.status(405).json({ ok: false, error: 'method_not_allowed' });
	}

	try {
		const snapshot = await getPublicSnapshot();
		res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
		return res.status(200).json(snapshot);
	} catch (err) {
		console.error('[analytics/public]', err);
		return res.status(503).json({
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
		});
	}
};
