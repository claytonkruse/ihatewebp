// Best-effort animated GIF frame extraction via ImageDecoder when available.

export type ExtractedFrame = {
	bitmap: ImageBitmap;
	index: number;
};

export function canDecodeGifFrames(): boolean {
	return typeof ImageDecoder !== 'undefined';
}

export async function extractGifFrames(file: File): Promise<ExtractedFrame[]> {
	if (!canDecodeGifFrames()) {
		throw new Error(
			'This browser cannot decode animated GIF frames (ImageDecoder is unavailable).'
		);
	}

	const buffer = await file.arrayBuffer();
	const decoder = new ImageDecoder({ data: buffer, type: 'image/gif' });
	await decoder.completed;

	const track = decoder.tracks.selectedTrack;
	const frameCount = track?.frameCount ?? 0;
	if (!frameCount) {
		throw new Error('No frames found in that GIF.');
	}

	const frames: ExtractedFrame[] = [];
	for (let i = 0; i < frameCount; i++) {
		const result = await decoder.decode({ frameIndex: i });
		const bitmap = await createImageBitmap(result.image);
		result.image.close();
		frames.push({ bitmap, index: i });
	}
	return frames;
}

export async function bitmapToPngBlob(bitmap: ImageBitmap): Promise<Blob> {
	const canvas = document.createElement('canvas');
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encode failed'))), 'image/png');
	});
}
