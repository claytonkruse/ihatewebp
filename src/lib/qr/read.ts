import jsQR from 'jsqr';

export type QrReadResult = {
	text: string;
	version: number;
	location: ReturnType<typeof jsQR> extends infer R
		? R extends { location: infer L }
			? L
			: never
		: never;
};

export function decodeQrFromImageData(imageData: ImageData): QrReadResult | null {
	const code = jsQR(imageData.data, imageData.width, imageData.height, {
		inversionAttempts: 'attemptBoth'
	});
	if (!code) return null;
	return {
		text: code.data,
		version: code.version,
		location: code.location
	};
}

export async function decodeQrFromFile(file: File): Promise<QrReadResult | null> {
	const bitmap = await createImageBitmap(file);
	try {
		const canvas = document.createElement('canvas');
		canvas.width = bitmap.width;
		canvas.height = bitmap.height;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Could not read the image.');
		ctx.drawImage(bitmap, 0, 0);
		return decodeQrFromImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
	} finally {
		bitmap.close();
	}
}
