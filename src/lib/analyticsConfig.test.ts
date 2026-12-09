import { describe, expect, it } from 'vitest';
import {
	hasAnalyticsStoreEnv,
	hasRemoteAnalyticsStoreEnv,
	hasUpstashAnalyticsStoreEnv,
	normalizeHttpsBaseUrl,
	resolveAnalyticsPublicConfig
} from './analyticsConfig';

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

	it('normalizes https base URLs', () => {
		expect(normalizeHttpsBaseUrl('https://counters.example.com/')).toBe(
			'https://counters.example.com'
		);
		expect(normalizeHttpsBaseUrl('http://insecure.example')).toBe('');
	});

	it('detects remote store credentials', () => {
		expect(
			hasRemoteAnalyticsStoreEnv({
				ANALYTICS_STORE_URL: 'https://counters.example.com',
				ANALYTICS_STORE_TOKEN: 'secret'
			})
		).toBe(true);
		expect(hasRemoteAnalyticsStoreEnv({ ANALYTICS_STORE_URL: 'https://x.com' })).toBe(false);
	});

	it('keeps Upstash as optional', () => {
		expect(
			hasUpstashAnalyticsStoreEnv({
				ANALYTICS_UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
				ANALYTICS_UPSTASH_REDIS_REST_TOKEN: 'tok'
			})
		).toBe(true);
		expect(hasAnalyticsStoreEnv({})).toBe(false);
		expect(
			hasAnalyticsStoreEnv({
				ANALYTICS_STORE_URL: 'https://counters.example.com',
				ANALYTICS_STORE_TOKEN: 'secret'
			})
		).toBe(true);
	});
});
