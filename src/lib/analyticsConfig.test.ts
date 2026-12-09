import { describe, expect, it } from 'vitest';
import {
	normalizeAnalyticsDashboardUrl,
	normalizeAnalyticsProviderLabel
} from './analyticsConfig';

describe('analyticsConfig', () => {
	it('returns empty when dashboard URL is unset', () => {
		expect(normalizeAnalyticsDashboardUrl(undefined)).toBe('');
		expect(normalizeAnalyticsDashboardUrl('')).toBe('');
		expect(normalizeAnalyticsDashboardUrl('   ')).toBe('');
	});

	it('accepts https dashboard URLs', () => {
		const url = 'https://plausible.io/share/example.com?auth=placeholder&embed=true';
		expect(normalizeAnalyticsDashboardUrl(url)).toBe(url);
	});

	it('rejects non-https and invalid URLs', () => {
		expect(normalizeAnalyticsDashboardUrl('http://example.com/share')).toBe('');
		expect(normalizeAnalyticsDashboardUrl('not-a-url')).toBe('');
	});

	it('trims provider labels', () => {
		expect(normalizeAnalyticsProviderLabel(undefined)).toBe('');
		expect(normalizeAnalyticsProviderLabel('  Plausible  ')).toBe('Plausible');
	});
});
