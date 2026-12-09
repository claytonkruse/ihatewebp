import type { GifFrame } from './types';

/** Turn one decoded GIF frame into a PNG blob. */
export async function frameToPngBlob(frame: GifFrame): Promise<Blob> {
	const canvas = new OffscreenCanvas(frame.width, frame.height);
	const ctx = canvas.getContext('2d')!;
	ctx.putImageData(new ImageData(new Uint8ClampedArray(frame.rgba), frame.width, frame.height), 0, 0);
	return canvas.convertToBlob({ type: 'image/png' });
}

export async function framesToPngBlobs(frames: GifFrame[]): Promise<Blob[]> {
	const out: Blob[] = [];
	for (const frame of frames) out.push(await frameToPngBlob(frame));
	return out;
}
