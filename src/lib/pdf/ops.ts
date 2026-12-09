import {
	PDFDocument,
	StandardFonts,
	rgb,
	degrees,
	type PDFPage,
	type RGB
} from '@cantoo/pdf-lib';

export async function loadPdf(bytes: Uint8Array, password?: string): Promise<PDFDocument> {
	return PDFDocument.load(bytes, {
		ignoreEncryption: !password,
		password
	});
}

export async function mergePdfs(files: Uint8Array[]): Promise<Uint8Array> {
	if (files.length < 2) throw new Error('Select at least two PDF files to merge.');

	const out = await PDFDocument.create();
	for (const bytes of files) {
		const src = await loadPdf(bytes);
		const pages = await out.copyPages(src, src.getPageIndices());
		for (const page of pages) out.addPage(page);
	}
	return out.save({ useObjectStreams: true });
}

export async function extractPages(bytes: Uint8Array, pageNumbers: number[]): Promise<Uint8Array> {
	if (!pageNumbers.length) throw new Error('No pages selected.');
	const src = await loadPdf(bytes);
	const out = await PDFDocument.create();
	const indices = pageNumbers.map((n) => n - 1);
	const pages = await out.copyPages(src, indices);
	for (const page of pages) out.addPage(page);
	return out.save({ useObjectStreams: true });
}

export async function splitIntoFiles(
	bytes: Uint8Array,
	groups: number[][]
): Promise<{ name: string; bytes: Uint8Array }[]> {
	const results: { name: string; bytes: Uint8Array }[] = [];
	for (let i = 0; i < groups.length; i++) {
		const pages = groups[i];
		const label =
			pages.length === 1 ? `page-${pages[0]}` : `pages-${pages[0]}-${pages[pages.length - 1]}`;
		results.push({ name: `${label}.pdf`, bytes: await extractPages(bytes, pages) });
	}
	return results;
}

/** Re-save with object streams. Gains vary; image-heavy PDFs may shrink little. */
export async function compressPdf(bytes: Uint8Array): Promise<{
	bytes: Uint8Array;
	before: number;
	after: number;
}> {
	const src = await loadPdf(bytes);
	const out = await PDFDocument.create();
	const pages = await out.copyPages(src, src.getPageIndices());
	for (const page of pages) out.addPage(page);

	const title = src.getTitle();
	if (title) out.setTitle(title);
	out.setProducer('iHATEWebP');
	out.setCreator('iHATEWebP');

	const compressed = await out.save({ useObjectStreams: true, addDefaultPage: false });
	return { bytes: compressed, before: bytes.byteLength, after: compressed.byteLength };
}

export type SignOptions = {
	text: string;
	pageNumber?: number; // 1-based; default last page
	xRatio?: number; // 0–1 from left
	yRatio?: number; // 0–1 from bottom
	fontSize?: number;
	color?: RGB;
};

export async function signPdf(bytes: Uint8Array, options: SignOptions): Promise<Uint8Array> {
	const text = options.text.trim();
	if (!text) throw new Error('Enter a signature.');

	const doc = await loadPdf(bytes);
	const pageCount = doc.getPageCount();
	const pageIndex = Math.min(Math.max((options.pageNumber ?? pageCount) - 1, 0), pageCount - 1);
	const page = doc.getPage(pageIndex);
	const { width, height } = page.getSize();
	const font = await doc.embedFont(StandardFonts.HelveticaOblique);
	const size = options.fontSize ?? 18;
	const x = width * (options.xRatio ?? 0.55);
	const y = height * (options.yRatio ?? 0.12);

	page.drawText(text, {
		x,
		y,
		size,
		font,
		color: options.color ?? rgb(0.05, 0.15, 0.45)
	});

	const date = new Date().toISOString().slice(0, 10);
	page.drawText(`Signed ${date}`, {
		x,
		y: y - size - 4,
		size: Math.max(8, size * 0.55),
		font: await doc.embedFont(StandardFonts.Helvetica),
		color: rgb(0.35, 0.35, 0.35)
	});

	return doc.save({ useObjectStreams: true });
}

export type WatermarkOptions = {
	text: string;
	opacity?: number;
	fontSize?: number;
	rotate?: number;
	color?: RGB;
};

export async function watermarkPdf(bytes: Uint8Array, options: WatermarkOptions): Promise<Uint8Array> {
	const text = options.text.trim();
	if (!text) throw new Error('Enter watermark text.');

	const doc = await loadPdf(bytes);
	const font = await doc.embedFont(StandardFonts.HelveticaBold);
	const size = options.fontSize ?? 48;
	const opacity = Math.min(1, Math.max(0.05, options.opacity ?? 0.25));
	const angle = options.rotate ?? -35;
	const color = options.color ?? rgb(0.55, 0.55, 0.55);
	const textWidth = font.widthOfTextAtSize(text, size);

	for (const page of doc.getPages()) {
		drawWatermarkOnPage(page, text, font, size, textWidth, opacity, angle, color);
	}

	return doc.save({ useObjectStreams: true });
}

function drawWatermarkOnPage(
	page: PDFPage,
	text: string,
	font: Awaited<ReturnType<PDFDocument['embedFont']>>,
	size: number,
	textWidth: number,
	opacity: number,
	angle: number,
	color: RGB
) {
	const { width, height } = page.getSize();
	page.drawText(text, {
		x: (width - textWidth) / 2,
		y: height / 2,
		size,
		font,
		color,
		opacity,
		rotate: degrees(angle)
	});
}

export async function passwordProtectPdf(
	bytes: Uint8Array,
	userPassword: string,
	ownerPassword?: string
): Promise<Uint8Array> {
	const user = userPassword.trim();
	if (!user) throw new Error('Enter a password.');

	const doc = await loadPdf(bytes);
	doc.encrypt({
		userPassword: user,
		ownerPassword: (ownerPassword?.trim() || user + '-owner'),
		permissions: {
			printing: 'highResolution',
			modifying: false,
			copying: false,
			annotating: false,
			fillingForms: true,
			contentAccessibility: true,
			documentAssembly: false
		},
		algorithm: 'AES-256'
	});
	return doc.save();
}

export async function getPageCount(bytes: Uint8Array): Promise<number> {
	const doc = await loadPdf(bytes);
	return doc.getPageCount();
}
