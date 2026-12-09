import { describe, expect, it } from 'vitest';
import { clampPixelCrop, cropGifFrames } from './crop';
import type { GifFrame } from './types';

describe('clampPixelCrop', () => {
	it('keeps the rectangle inside the frame', () => {
		expect(clampPixelCrop({ x: -5, y: 90, width: 50, height: 50 }, 100, 100)).toEqual({
			x: 0,
			y: 90,
			width: 50,
			height: 10
		});
	});
});

describe('cropGifFrames', () => {
	it('crops rgba pixels', () => {
		const rgba = new Uint8ClampedArray(4 * 4 * 4);
		for (let i = 0; i < rgba.length; i++) rgba[i] = i % 256;
		const frame: GifFrame = { rgba, width: 4, height: 4, delay: 100 };
		const cropped = cropGifFrames([frame], { x: 1, y: 1, width: 2, height: 2 });
		expect(cropped[0].width).toBe(2);
		expect(cropped[0].height).toBe(2);
		expect(cropped[0].rgba.length).toBe(2 * 2 * 4);
		// top-left of crop is pixel (1,1) of the source
		const srcStart = (1 * 4 + 1) * 4;
		expect([...cropped[0].rgba.slice(0, 4)]).toEqual([...rgba.slice(srcStart, srcStart + 4)]);
	});
});
