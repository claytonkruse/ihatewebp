import { describe, expect, it } from 'vitest';
import { dataUrlBytes, fitUnderSize } from './imageCompress';

// A fake encoder: size grows with pixel count and with quality.
const size = async (height: number, quality: number) =>
	Math.round(height * height * (0.2 + quality));

describe('dataUrlBytes', () => {
	it('counts the decoded bytes, ignoring padding', () => {
		expect(dataUrlBytes('data:image/png;base64,QUJD')).toBe(3);
		expect(dataUrlBytes('data:image/png;base64,QUI=')).toBe(2);
		expect(dataUrlBytes('data:image/png;base64,QQ==')).toBe(1);
	});
});

describe('fitUnderSize', () => {
	it('keeps the best quality when the image already fits', async () => {
		const r = await fitUnderSize({ maxBytes: 10_000_000, startHeight: 1000, lossy: true, size });
		expect(r).toMatchObject({ height: 1000, quality: 0.92, fits: true });
	});

	it('lowers quality before it shrinks the image', async () => {
		const r = await fitUnderSize({ maxBytes: 1_000_000, startHeight: 1000, lossy: true, size });
		expect(r.height).toBe(1000);
		expect(r.quality).toBeGreaterThan(0.3);
		expect(r.quality).toBeLessThan(0.92);
		expect(r.bytes).toBeLessThanOrEqual(1_000_000);
	});

	it('shrinks the image when the lowest quality is still too big', async () => {
		const r = await fitUnderSize({ maxBytes: 100_000, startHeight: 1000, lossy: true, size });
		expect(r.height).toBeLessThan(1000);
		expect(r.fits).toBe(true);
		expect(r.bytes).toBeLessThanOrEqual(100_000);
	});

	it('only shrinks the image for formats without quality', async () => {
		const r = await fitUnderSize({ maxBytes: 500_000, startHeight: 1000, lossy: false, size });
		expect(r.quality).toBe(1);
		expect(r.height).toBeLessThan(1000);
		expect(r.fits).toBe(true);
	});

	it('reports when nothing fits', async () => {
		const r = await fitUnderSize({ maxBytes: 10, startHeight: 1000, lossy: true, size });
		expect(r.fits).toBe(false);
		expect(r.height).toBe(64);
	});
});
