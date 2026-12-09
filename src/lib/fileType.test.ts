import { describe, expect, it } from 'vitest';
import { detectFileType } from './fileType';
import { toolsForDetectedType } from './dropRouter';

describe('detectFileType', () => {
	it('detects PNG', () => {
		const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
		expect(detectFileType(bytes)?.id).toBe('png');
	});

	it('detects JPEG', () => {
		const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
		expect(detectFileType(bytes)?.id).toBe('jpeg');
	});

	it('detects WebP via RIFF+WEBP', () => {
		const bytes = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
		expect(detectFileType(bytes)?.id).toBe('webp');
	});

	it('detects ZIP', () => {
		const bytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]);
		expect(detectFileType(bytes)?.id).toBe('zip');
	});

	it('detects PDF', () => {
		const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
		expect(detectFileType(bytes)?.category).toBe('document');
	});

	it('detects SVG text', () => {
		const text = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
		const bytes = new TextEncoder().encode(text);
		expect(detectFileType(bytes)?.id).toBe('svg');
	});

	it('returns undefined for empty input', () => {
		expect(detectFileType(new Uint8Array())).toBeUndefined();
	});
});

describe('toolsForDetectedType', () => {
	it('routes zip to unzip only', () => {
		const tools = toolsForDetectedType({
			id: 'zip',
			label: 'ZIP archive',
			category: 'archive',
			mime: 'application/zip'
		});
		expect(tools).toHaveLength(1);
		expect(tools[0].href).toBe('/unzip/');
	});

	it('offers several image tools', () => {
		const tools = toolsForDetectedType({
			id: 'png',
			label: 'PNG image',
			category: 'image',
			mime: 'image/png'
		});
		expect(tools.length).toBeGreaterThan(1);
		expect(tools.some((t) => t.href === '/compress/')).toBe(true);
		expect(tools.some((t) => t.href === '/image-editor/')).toBe(true);
	});

	it('routes audio to the audio editor', () => {
		const tools = toolsForDetectedType({
			id: 'mp3',
			label: 'MP3 audio',
			category: 'audio',
			mime: 'audio/mpeg'
		});
		expect(tools.map((t) => t.href)).toEqual(['/audio/']);
	});
});
