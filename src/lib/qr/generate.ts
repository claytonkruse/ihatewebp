import QRCode from 'qrcode';

export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export async function generateQrPngDataUrl(
	text: string,
	options: { errorCorrectionLevel?: QrErrorCorrection; margin?: number; width?: number } = {}
): Promise<string> {
	const value = text.trim();
	if (!value) throw new Error('Enter text to encode.');

	return QRCode.toDataURL(value, {
		errorCorrectionLevel: options.errorCorrectionLevel ?? 'M',
		margin: options.margin ?? 2,
		width: options.width ?? 256,
		type: 'image/png'
	});
}

export async function generateQrSvg(
	text: string,
	options: { errorCorrectionLevel?: QrErrorCorrection; margin?: number; width?: number } = {}
): Promise<string> {
	const value = text.trim();
	if (!value) throw new Error('Enter text to encode.');

	return QRCode.toString(value, {
		type: 'svg',
		errorCorrectionLevel: options.errorCorrectionLevel ?? 'M',
		margin: options.margin ?? 2,
		width: options.width ?? 256
	});
}

export function svgToBlob(svg: string): Blob {
	return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
}
