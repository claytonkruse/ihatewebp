import { describe, expect, it } from 'vitest';
import {
	formatMetricNumber,
	normalizePublicAnalyticsStats
} from './analyticsStats';

describe('analyticsStats', () => {
	it('normalizes a first-party public snapshot', () => {
		const stats = normalizePublicAnalyticsStats({
			configured: true,
			durable: true,
			mode: 'remote',
			pageviews: 1200,
			toolViews: 800,
			period: 'all time',
			updatedAt: '2026-04-09T12:00:00Z',
			pages: [{ path: '/convert/png/', pageviews: 400 }],
			tools: [{ path: '/convert/png/', name: 'Convert to PNG', pageviews: 400 }],
			days: [{ day: '2026-04-08', pageviews: 50 }]
		});

		expect(stats.pageviews).toBe(1200);
		expect(stats.toolViews).toBe(800);
		expect(stats.pages[0]?.path).toBe('/convert/png/');
		expect(stats.tools[0]?.name).toBe('Convert to PNG');
		expect(stats.days[0]?.day).toBe('2026-04-08');
	});

	it('formats metric numbers', () => {
		expect(formatMetricNumber(12345)).toBe('12,345');
		expect(formatMetricNumber(undefined)).toBe('—');
	});
});
