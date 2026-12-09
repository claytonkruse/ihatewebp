import { describe, expect, it } from 'vitest';
import { hasAnalyticsStoreEnv, resolveAnalyticsPublicConfig } from './analyticsConfig';

describe('analyticsConfig', () => {
	it('enables collection by default', () => {
		expect(resolveAnalyticsPublicConfig({}).collectEnabled).toBe(true);
	});

	it('disables collection when PUBLIC_ANALYTICS_ENABLED is falsey', () => {
		expect(resolveAnalyticsPublicConfig({ PUBLIC_ANALYTICS_ENABLED: 'false' }).collectEnabled).toBe(
			false
		);
		expect(resolveAnalyticsPublicConfig({ PUBLIC_ANALYTICS_ENABLED: '0' }).collectEnabled).toBe(
			false
		);
		expect(resolveAnalyticsPublicConfig({ PUBLIC_ANALYTICS_ENABLED: 'off' }).collectEnabled).toBe(
			false
		);
	});

	it('requires https Redis REST URL and token', () => {
		expect(hasAnalyticsStoreEnv({})).toBe(false);
		expect(
			hasAnalyticsStoreEnv({
				ANALYTICS_UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
				ANALYTICS_UPSTASH_REDIS_REST_TOKEN: 'tok'
			})
		).toBe(true);
		expect(
			hasAnalyticsStoreEnv({
				ANALYTICS_UPSTASH_REDIS_REST_URL: 'http://insecure.example',
				ANALYTICS_UPSTASH_REDIS_REST_TOKEN: 'tok'
			})
		).toBe(false);
	});
});
