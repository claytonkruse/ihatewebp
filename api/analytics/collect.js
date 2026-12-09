const { recordPageview } = require('./_store.cjs');
const { allowed, tools } = require('./_paths.cjs');

const allowedSet = new Set(allowed);
const toolSet = new Set(tools);

const BOT_UA =
	/(bot|spider|crawl|slurp|facebookexternalhit|preview|monitor|headless|wget|curl|python-requests)/i;

function looksLikeBot(ua) {
	if (!ua || ua.length < 12) return true;
	return BOT_UA.test(ua);
}

function canonicalPath(pathname) {
	const path = String(pathname || '/').split(/[?#]/)[0] || '/';
	if (path === '/') return '/';
	return path.endsWith('/') ? path : `${path}/`;
}

function normalizeAllowed(raw) {
	if (!raw || typeof raw !== 'string') return null;
	const trimmed = raw.trim();
	if (!trimmed.startsWith('/') || trimmed.includes('://') || trimmed.length > 200) return null;
	const path = canonicalPath(trimmed);
	if (/[^\w\-./~%]/.test(path)) return null;
	return allowedSet.has(path) ? path : null;
}

module.exports = async function handler(req, res) {
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		return res.status(405).json({ ok: false, error: 'method_not_allowed' });
	}

	if (looksLikeBot(req.headers['user-agent'])) {
		return res.status(200).json({ ok: true, recorded: false, reason: 'bot' });
	}

	const body = req.body;
	if (!body || typeof body !== 'object') {
		return res.status(400).json({ ok: false, error: 'invalid_body' });
	}
	if (body.event !== 'pageview') {
		return res.status(400).json({ ok: false, error: 'unsupported_event' });
	}
	if (typeof body.path !== 'string') {
		return res.status(400).json({ ok: false, error: 'invalid_path' });
	}

	const path = normalizeAllowed(body.path);
	if (!path) {
		return res.status(400).json({ ok: false, error: 'path_not_allowed' });
	}

	try {
		await recordPageview(path, toolSet.has(path));
		return res.status(200).json({ ok: true, recorded: true });
	} catch (err) {
		console.error('[analytics/collect]', err);
		return res.status(503).json({ ok: false, error: 'store_failed' });
	}
};
