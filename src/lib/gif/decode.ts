import { decompressFrames, parseGIF } from 'gifuct-js';
import type { DecodedGif, GifFrame } from './types';

/** Parse a GIF into full-frame RGBA bitmaps (disposal handled). */
export function decodeGif(buffer: ArrayBuffer): DecodedGif {
	const parsed = parseGIF(buffer);
	const frames = decompressFrames(parsed, true);
	const width = parsed.lsd.width;
	const height = parsed.lsd.height;

	const canvas = new OffscreenCanvas(width, height);
	const ctx = canvas.getContext('2d')!;
	const full = ctx.createImageData(width, height);
	const output: GifFrame[] = [];

	for (const frame of frames) {
		const { left, top, width: fw, height: fh } = frame.dims;
		const patch = frame.patch;
		const temp = new ImageData(fw, fh);
		temp.data.set(patch);

		if (frame.disposalType === 2) {
			ctx.clearRect(0, 0, width, height);
		}

		const patchCanvas = new OffscreenCanvas(fw, fh);
		const patchCtx = patchCanvas.getContext('2d')!;
		patchCtx.putImageData(temp, 0, 0);
		ctx.drawImage(patchCanvas, left, top);

		const image = ctx.getImageData(0, 0, width, height);
		full.data.set(image.data);
		output.push({
			rgba: new Uint8ClampedArray(full.data),
			width,
			height,
			delay: Math.max(20, (frame.delay || 1) * 10)
		});
	}

	return { width, height, frames: output };
}

export async function decodeGifFile(file: File): Promise<DecodedGif> {
	return decodeGif(await file.arrayBuffer());
}
