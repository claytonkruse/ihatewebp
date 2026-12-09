import { describe, expect, it } from 'vitest';
import { encodeGif } from './gif';

describe('encodeGif', () => {
	it('emits a GIF89a header and trailer', () => {
		const w = 2;
		const h = 2;
		const data = new Uint8ClampedArray([
			255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 0, 255
		]);
		const bytes = encodeGif([{ width: w, height: h, data, delayCs: 10 }], 4);
		expect(String.fromCharCode(...bytes.slice(0, 6))).toBe('GIF89a');
		expect(bytes[bytes.length - 1]).toBe(0x3b);
	});

	it('rejects empty frame lists', () => {
		expect(() => encodeGif([])).toThrow(RangeError);
	});
});
