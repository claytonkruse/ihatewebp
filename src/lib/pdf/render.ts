import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let workerReady = false;

function ensureWorker() {
	if (workerReady) return;
	GlobalWorkerOptions.workerSrc = workerSrc;
	workerReady = true;
}

export async function openPdfJs(
	bytes: Uint8Array,
	password?: string
): Promise<PDFDocumentProxy> {
	ensureWorker();
	const loading = getDocument({
		data: bytes.slice(),
		password,
		useSystemFonts: true
	});
	return loading.promise;
}

export async function pdfPageToPngBlob(
	pdf: PDFDocumentProxy,
	pageNumber: number,
	scale = 2
): Promise<Blob> {
	const page = await pdf.getPage(pageNumber);
	const viewport = page.getViewport({ scale });
	const canvas = document.createElement('canvas');
	canvas.width = Math.ceil(viewport.width);
	canvas.height = Math.ceil(viewport.height);
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('Could not create a canvas for rendering.');

	await page.render({ canvasContext: ctx, viewport, canvas }).promise;

	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob) resolve(blob);
			else reject(new Error('Could not encode page as PNG.'));
		}, 'image/png');
	});
}

export async function pdfToImages(
	bytes: Uint8Array,
	scale = 2,
	password?: string
): Promise<{ page: number; blob: Blob }[]> {
	const pdf = await openPdfJs(bytes, password);
	try {
		const out: { page: number; blob: Blob }[] = [];
		for (let page = 1; page <= pdf.numPages; page++) {
			out.push({ page, blob: await pdfPageToPngBlob(pdf, page, scale) });
		}
		return out;
	} finally {
		await pdf.cleanup();
		await pdf.loadingTask.destroy();
	}
}

export async function pdfToText(bytes: Uint8Array, password?: string): Promise<string> {
	const pdf = await openPdfJs(bytes, password);
	try {
		const parts: string[] = [];
		for (let page = 1; page <= pdf.numPages; page++) {
			const p = await pdf.getPage(page);
			const content = await p.getTextContent();
			const line = content.items
				.map((item) => ('str' in item ? item.str : ''))
				.join(' ')
				.replace(/\s+/g, ' ')
				.trim();
			if (line) parts.push(line);
			parts.push(''); // blank line between pages
		}
		return parts.join('\n').trim() + (parts.length ? '\n' : '');
	} finally {
		await pdf.cleanup();
		await pdf.loadingTask.destroy();
	}
}
