import { describe, expect, it } from 'vitest';
import {
	formatOklch,
	hslToRgb,
	oklchToRgb,
	parseHex,
	rgbToHex,
	rgbToHsl,
	rgbToOklch
} from './color';

describe('parseHex / rgbToHex', () => {
	it('parses 6-digit hex', () => {
		expect(parseHex('#3b82f6')).toEqual({ r: 59, g: 130, b: 246 });
	});

	it('parses 3-digit hex', () => {
		expect(parseHex('#abc')).toEqual({ r: 170, g: 187, b: 204 });
	});

	it('round-trips rgb', () => {
		const rgb = { r: 12, g: 34, b: 56 };
		expect(parseHex(rgbToHex(rgb))).toEqual(rgb);
	});
});

describe('HSL', () => {
	it('converts pure red', () => {
		const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
		expect(hsl.h).toBeCloseTo(0, 5);
		expect(hsl.s).toBeCloseTo(100, 5);
		expect(hsl.l).toBeCloseTo(50, 5);
		expect(hslToRgb(hsl)).toEqual({ r: 255, g: 0, b: 0 });
	});
});

describe('OKLCH', () => {
	it('round-trips approximately for mid blue', () => {
		const original = { r: 59, g: 130, b: 246 };
		const oklch = rgbToOklch(original);
		const back = oklchToRgb(oklch);
		expect(back.r).toBeGreaterThan(50);
		expect(back.r).toBeLessThan(70);
		expect(back.b).toBeGreaterThan(230);
		expect(formatOklch(oklch)).toContain('oklch(');
	});
});
