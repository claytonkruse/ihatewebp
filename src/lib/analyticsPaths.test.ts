import { describe, expect, it } from 'vitest';
import { buildAllowedAnalyticsPaths, normalizeAllowedAnalyticsPath } from './analyticsPaths';

describe('analyticsPaths', () => {
	const allowed = buildAllowedAnalyticsPaths([
		'/compress/',
		'/convert/png/',
		'/letterbox/?w=1&h=1'
	]);

	it('allows known site paths', () => {
		expect(normalizeAllowedAnalyticsPath('/', allowed)).toBe('/');
		expect(normalizeAllowedAnalyticsPath('/analytics', allowed)).toBe('/analytics/');
		expect(normalizeAllowedAnalyticsPath('/convert/png/', allowed)).toBe('/convert/png/');
		expect(normalizeAllowedAnalyticsPath('/convert/png/?x=1', allowed)).toBe('/convert/png/');
	});

	it('rejects unknown or unsafe paths', () => {
		expect(normalizeAllowedAnalyticsPath('/not-a-real-tool/', allowed)).toBeNull();
		expect(normalizeAllowedAnalyticsPath('https://evil.example/', allowed)).toBeNull();
	});
});
