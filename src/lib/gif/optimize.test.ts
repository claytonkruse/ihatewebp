import { describe, expect, it } from 'vitest';
import { optimizeHints } from './optimize';

describe('optimizeHints', () => {
	it('is gentler for light mode', () => {
		const light = optimizeHints(320, 240, 20, 500_000, 'light');
		const heavy = optimizeHints(320, 240, 20, 500_000, 'heavy');
		expect(light.maxColors).toBeGreaterThanOrEqual(heavy.maxColors);
		expect(light.scale).toBeGreaterThanOrEqual(heavy.scale);
	});

	it('drops frames when there are many', () => {
		const hints = optimizeHints(800, 600, 100, 8_000_000, 'heavy');
		expect(hints.frameStep).toBeGreaterThan(1);
	});
});
