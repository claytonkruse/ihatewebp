import { beforeEach, describe, expect, it } from 'vitest';
import {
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
