import { describe, expect, it } from 'vitest';
import { convertUnit } from './units';

describe('convertUnit', () => {
	it('converts meters to feet', () => {
		const ft = convertUnit(1, 'm', 'ft', 'length');
		expect(ft).toBeCloseTo(3.28084, 4);
	});

	it('converts celsius to fahrenheit', () => {
		expect(convertUnit(100, 'C', 'F', 'temperature')).toBeCloseTo(212, 5);
	});

	it('converts megabytes to bytes', () => {
		expect(convertUnit(1, 'MB', 'B', 'data')).toBe(1024 * 1024);
	});
});
