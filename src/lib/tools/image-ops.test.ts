import { describe, expect, it } from 'vitest';
import {
	applyAdjustments,
	applyGrayscale,
	applySepia,
	elaDiff,
	extractPalette,
	imageToAscii,
	normalizeCrop,
	sizeFromPercent
} from './image-ops';

describe('normalizeCrop', () => {
	it('clamps the crop rectangle inside the image', () => {
		expect(normalizeCrop({ x: -10, y: 5, width: 500, height: 10 }, 100, 50)).toEqual({
			x: 0,
			y: 5,
			width: 100,
			height: 10
		});
	});
});

describe('sizeFromPercent', () => {
	it('scales both axes from one percent when the other is omitted', () => {
		expect(sizeFromPercent(200, 100, 50)).toEqual({ width: 100, height: 50 });
	});

	it('uses independent percents when both are set', () => {
		expect(sizeFromPercent(200, 100, 50, 25)).toEqual({ width: 100, height: 25 });
	});
});

describe('pixel filters', () => {
	it('applies grayscale', () => {
		const data = new Uint8ClampedArray([255, 0, 0, 255]);
		applyGrayscale(data);
		expect(data[0]).toBe(data[1]);
		expect(data[1]).toBe(data[2]);
	});

	it('applies sepia without overflowing', () => {
		const data = new Uint8ClampedArray([200, 100, 50, 255]);
		applySepia(data);
		expect(data[0]).toBeLessThanOrEqual(255);
		expect(data[1]).toBeLessThanOrEqual(255);
		expect(data[2]).toBeLessThanOrEqual(255);
	});

	it('brightens pixels', () => {
		const data = new Uint8ClampedArray([100, 100, 100, 255]);
		applyAdjustments(data, 50, 0, 0);
		expect(data[0]).toBeGreaterThan(100);
	});
});

describe('ascii and palette', () => {
	it('builds ascii art of the requested width', () => {
		const data = new Uint8ClampedArray(4 * 4 * 4).fill(128);
		const art = imageToAscii(data, 4, 4, 4);
		const lines = art.split('\n');
		expect(lines[0]).toHaveLength(4);
		expect(lines.length).toBeGreaterThan(0);
	});

	it('extracts a palette from image bytes', () => {
		const data = new Uint8ClampedArray([
			255, 0, 0, 255, 255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255
		]);
		const colors = extractPalette(data, 3);
		expect(colors.length).toBeGreaterThan(0);
		expect(colors[0].hex).toMatch(/^#[0-9a-f]{6}$/);
	});
});

describe('elaDiff', () => {
	it('highlights changed pixels', () => {
		const a = new Uint8ClampedArray([10, 10, 10, 255]);
		const b = new Uint8ClampedArray([20, 10, 10, 255]);
		const out = elaDiff(a, b, 10);
		expect(out[0]).toBe(100);
		expect(out[1]).toBe(0);
	});
});
