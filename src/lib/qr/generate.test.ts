import { describe, expect, it } from 'vitest';
import { generateQrPngDataUrl, generateQrSvg, svgToBlob } from './generate';

describe('generateQrPngDataUrl', () => {
	it('returns a PNG data URL for text', async () => {
		const url = await generateQrPngDataUrl('https://ihatewebp.com');
		expect(url.startsWith('data:image/png;base64,')).toBe(true);
	});

	it('rejects empty text', async () => {
		await expect(generateQrPngDataUrl('   ')).rejects.toThrow(/Enter text/);
	});
});

describe('generateQrSvg', () => {
	it('returns SVG markup', async () => {
		const svg = await generateQrSvg('hello');
		expect(svg).toContain('<svg');
		expect(svg).toContain('</svg>');
	});
});

describe('svgToBlob', () => {
	it('creates an SVG blob', () => {
		const blob = svgToBlob('<svg></svg>');
		expect(blob.type).toContain('image/svg+xml');
		expect(blob.size).toBeGreaterThan(0);
	});
});
