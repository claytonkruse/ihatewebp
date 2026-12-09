import { describe, expect, it } from 'vitest';
import { decodeQrFromImageData } from './read';

describe('decodeQrFromImageData', () => {
	it('returns null for empty image data', () => {
		const data = {
			data: new Uint8ClampedArray(8 * 8 * 4),
			width: 8,
			height: 8,
			colorSpace: 'srgb'
		} as ImageData;
		expect(decodeQrFromImageData(data)).toBeNull();
	});
});
