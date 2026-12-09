import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts } from '@cantoo/pdf-lib';
import {
	compressPdf,
	extractPages,
	getPageCount,
	mergePdfs,
	passwordProtectPdf,
	signPdf,
	splitIntoFiles,
	watermarkPdf
} from './ops';

async function samplePdf(pages = 2, label = 'Page'): Promise<Uint8Array> {
	const doc = await PDFDocument.create();
	const font = await doc.embedFont(StandardFonts.Helvetica);
	for (let i = 1; i <= pages; i++) {
		const page = doc.addPage([400, 500]);
		page.drawText(`${label} ${i}`, { x: 40, y: 420, size: 18, font });
	}
	return doc.save();
}

describe('pdf ops', () => {
	it('merges documents', async () => {
		const a = await samplePdf(1, 'A');
		const b = await samplePdf(2, 'B');
		const merged = await mergePdfs([a, b]);
		expect(await getPageCount(merged)).toBe(3);
	});

	it('extracts and splits pages', async () => {
		const src = await samplePdf(4);
		const extracted = await extractPages(src, [2, 4]);
		expect(await getPageCount(extracted)).toBe(2);

		const files = await splitIntoFiles(src, [
			[1, 2],
			[3],
			[4]
		]);
		expect(files).toHaveLength(3);
		expect(files[0].name).toBe('pages-1-2.pdf');
		expect(await getPageCount(files[1].bytes)).toBe(1);
	});

	it('compresses by re-saving', async () => {
		const src = await samplePdf(3);
		const result = await compressPdf(src);
		expect(result.after).toBeGreaterThan(200);
		expect(await getPageCount(result.bytes)).toBe(3);
	});

	it('signs and watermarks', async () => {
		const src = await samplePdf(2);
		const signed = await signPdf(src, { text: 'Jane Doe', pageNumber: 2 });
		expect(await getPageCount(signed)).toBe(2);

		const marked = await watermarkPdf(src, { text: 'DRAFT', opacity: 0.3 });
		expect(await getPageCount(marked)).toBe(2);
	});

	it('password-protects a PDF', async () => {
		const src = await samplePdf(1);
		const locked = await passwordProtectPdf(src, 'secret-pass');
		expect(locked.byteLength).toBeGreaterThan(200);
		// Encrypted PDFs still start with %PDF-
		expect(String.fromCharCode(...locked.slice(0, 5))).toBe('%PDF-');
	});
});
