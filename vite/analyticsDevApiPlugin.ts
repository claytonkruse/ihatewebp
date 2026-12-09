/**
 * Local `vite dev` stand-in for Vercel `/api/analytics/*` routes.
 */
import type { Connect, Plugin } from 'vite';
import {
	handleAnalyticsCollect,
	handleAnalyticsPublic
} from '../src/lib/server/analyticsHandlers';

async function readJson(req: Connect.IncomingMessage): Promise<unknown> {
	const chunks: Buffer[] = [];
	for await (const chunk of req) {
		chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
	}
	if (!chunks.length) return null;
	try {
		return JSON.parse(Buffer.concat(chunks).toString('utf8'));
	} catch {
		return null;
	}
}

function sendJson(
	res: Connect.ServerResponse,
	status: number,
	body: Record<string, unknown>,
	extraHeaders?: Record<string, string>
) {
	const payload = JSON.stringify(body);
	res.statusCode = status;
	res.setHeader('Content-Type', 'application/json; charset=utf-8');
	res.setHeader('Content-Length', Buffer.byteLength(payload));
	if (extraHeaders) {
		for (const [key, value] of Object.entries(extraHeaders)) {
			res.setHeader(key, value);
		}
	}
	res.end(payload);
}

export function analyticsDevApiPlugin(): Plugin {
	return {
		name: 'ihatewebp-analytics-dev-api',
		configureServer(server) {
			server.middlewares.use(async (req, res, next) => {
				const url = req.url?.split('?')[0] ?? '';
				if (url !== '/api/analytics/collect' && url !== '/api/analytics/public') {
					next();
					return;
				}

				try {
					if (url === '/api/analytics/collect') {
						if (req.method !== 'POST') {
							sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
							return;
						}
						const body = await readJson(req);
						if (body === null && (req.headers['content-length'] ?? '0') !== '0') {
							sendJson(res, 400, { ok: false, error: 'invalid_json' });
							return;
						}
						const result = await handleAnalyticsCollect({
							userAgent: req.headers['user-agent'] ?? null,
							body,
							env: process.env
						});
						sendJson(res, result.status, result.body);
						return;
					}

					if (req.method !== 'GET') {
						sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
						return;
					}
					const result = await handleAnalyticsPublic({ env: process.env });
					sendJson(res, result.status, result.body, {
						'Cache-Control': 'public, max-age=30, stale-while-revalidate=60'
					});
				} catch (err) {
					console.error('[analytics-dev-api]', err);
					sendJson(res, 500, { ok: false, error: 'internal_error' });
				}
			});
		}
	};
}
