import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	analyticsStoreMode,
	getPublicAnalyticsSnapshot,
	recordPageview,
	resetMemoryAnalyticsStore
} from './analyticsStore';

describe('analyticsStore (memory)', () => {
	beforeEach(() => {
		resetMemoryAnalyticsStore();
	});

	it('increments pageviews and exposes a public snapshot', async () => {
		await recordPageview('/');
		await recordPageview('/convert/png/', {}, { isTool: true });
		await recordPageview('/convert/png/', {}, { isTool: true });

		const snap = await getPublicAnalyticsSnapshot(
			{},
			{ nameForPath: (path) => (path === '/convert/png/' ? 'Convert to PNG' : null) }
		);
		expect(snap.pageviews).toBe(3);
		expect(snap.toolViews).toBe(2);
		expect(snap.durable).toBe(false);
		expect(snap.mode).toBe('memory');
		expect(snap.pages[0]?.path).toBe('/convert/png/');
		expect(snap.pages[0]?.pageviews).toBe(2);
		expect(snap.tools[0]).toMatchObject({
			path: '/convert/png/',
			name: 'Convert to PNG',
			pageviews: 2
		});
		expect(snap.days.length).toBeGreaterThanOrEqual(1);
	});
});

describe('analyticsStore (remote HTTPS)', () => {
	beforeEach(() => {
		resetMemoryAnalyticsStore();
		vi.unstubAllGlobals();
	});

	it('POSTs pageviews to the remote counter API', async () => {
		const fetchImpl = vi.fn(async () => new Response(null, { status: 204 }));
		vi.stubGlobal('fetch', fetchImpl);

		await recordPageview(
			'/compress/',
			{
				ANALYTICS_STORE_URL: 'https://counters.example.com',
				ANALYTICS_STORE_TOKEN: 'tok'
			},
			{ isTool: true }
		);

		expect(analyticsStoreMode({
			ANALYTICS_STORE_URL: 'https://counters.example.com',
			ANALYTICS_STORE_TOKEN: 'tok'
		})).toBe('remote');
		expect(fetchImpl).toHaveBeenCalledOnce();
		const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('https://counters.example.com/v1/pageview');
		expect(init.method).toBe('POST');
		expect(init.headers).toMatchObject({
			Authorization: 'Bearer tok'
		});
		expect(JSON.parse(String(init.body))).toEqual({ path: '/compress/', isTool: true });
	});

	it('reads public aggregates from the remote counter API', async () => {
		const fetchImpl = vi.fn(async () =>
			Response.json({
				pageviews: 9,
				toolViews: 4,
				period: 'all time',
				updatedAt: '2026-04-09T12:00:00Z',
				pages: [{ path: '/', pageviews: 5 }],
				tools: [{ path: '/compress/', pageviews: 4 }],
				days: [{ day: '2026-04-09', pageviews: 9 }]
			})
		);
		vi.stubGlobal('fetch', fetchImpl);

		const snap = await getPublicAnalyticsSnapshot({
			ANALYTICS_STORE_URL: 'https://counters.example.com/',
			ANALYTICS_STORE_TOKEN: 'tok'
		});

		expect(snap.mode).toBe('remote');
		expect(snap.durable).toBe(true);
		expect(snap.pageviews).toBe(9);
		expect(snap.toolViews).toBe(4);
		expect(snap.pages[0]?.path).toBe('/');
		expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://counters.example.com/v1/public');
	});
});
