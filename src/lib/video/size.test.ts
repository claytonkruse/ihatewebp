import { describe, expect, it } from 'vitest';
import { clampCrop, cropSourceRect, outputSize } from './size';

describe('outputSize', () => {
	it('scales down to even dimensions', () => {
		expect(outputSize(1920, 1080, 720)).toEqual({ width: 1280, height: 720 });
	});

	it('does not upscale', () => {
		expect(outputSize(640, 360, 720)).toEqual({ width: 640, height: 360 });
	});
});

describe('clampCrop', () => {
	it('keeps the crop inside the unit square', () => {
		const crop = clampCrop({ x: -0.2, y: 0.9, w: 2, h: 0.5 });
		expect(crop.x).toBe(0);
		expect(crop.y).toBe(0.9);
		expect(crop.w).toBe(1);
		expect(crop.h).toBeCloseTo(0.1);
	});
});

describe('cropSourceRect', () => {
	it('maps normalized crop to pixels', () => {
		expect(cropSourceRect(200, 100, { x: 0.25, y: 0.25, w: 0.5, h: 0.5 })).toEqual({
			sx: 50,
			sy: 25,
			sw: 100,
			sh: 50
		});
	});
});
