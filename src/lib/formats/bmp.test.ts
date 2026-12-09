import { describe, expect, it } from 'vitest';
import { encodeBmp } from './bmp';
import { encodeTga } from './tga';
import { encodeTiff } from './tiff';

function solidImage(width: number, height: number, rgba: [number, number, number, number]) {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let i = 0; i < data.length; i += 4) {
		data[i] = rgba[0];
		data[i + 1] = rgba[1];
		data[i + 2] = rgba[2];
		data[i + 3] = rgba[3];
	}
	return { width, height, data } as ImageData;
}

describe('binary image encoders', () => {
	it('encodes a BMP with a BM header', () => {
		const buf = encodeBmp(solidImage(2, 2, [255, 0, 0, 255]));
		const bytes = new Uint8Array(buf);
		expect(bytes[0]).toBe(0x42);
		expect(bytes[1]).toBe(0x4d);
		expect(buf.byteLength).toBeGreaterThan(54);
	});

	it('encodes a TGA with true-color type', () => {
		const buf = encodeTga(solidImage(2, 2, [0, 255, 0, 255]));
		const bytes = new Uint8Array(buf);
		expect(bytes[2]).toBe(2);
		expect(bytes[16]).toBe(32);
	});

	it('encodes a little-endian TIFF', () => {
		const buf = encodeTiff(solidImage(2, 2, [0, 0, 255, 255]));
		const bytes = new Uint8Array(buf);
		expect(bytes[0]).toBe(0x49);
		expect(bytes[1]).toBe(0x49);
		expect(bytes[2]).toBe(42);
	});
});
