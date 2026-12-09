// @ts-expect-error gifenc ships without TypeScript types
import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import type { GifFrame } from './types';

export type EncodeGifOptions = {
	/** Max colors per frame palette (2–256). */
	maxColors?: number;
	/** Scale every frame by this factor (0–1). */
	scale?: number;
	/** Keep every Nth frame (1 = all). */
	frameStep?: number;
};

function scaleRgba(
	rgba: Uint8ClampedArray,
	width: number,
	height: number,
	scale: number
): { data: Uint8ClampedArray; width: number; height: number } {
	if (scale >= 0.999) return { data: rgba, width, height };
	const w = Math.max(1, Math.round(width * scale));
	const h = Math.max(1, Math.round(height * scale));
	const src = new OffscreenCanvas(width, height);
	const sctx = src.getContext('2d')!;
	const img = new ImageData(new Uint8ClampedArray(rgba), width, height);
	sctx.putImageData(img, 0, 0);
	const dst = new OffscreenCanvas(w, h);
	const dctx = dst.getContext('2d')!;
	dctx.imageSmoothingEnabled = true;
	dctx.drawImage(src, 0, 0, w, h);
	return { data: dctx.getImageData(0, 0, w, h).data, width: w, height: h };
}

/** Encode RGBA frames into a GIF blob. */
export function encodeGif(frames: GifFrame[], options: EncodeGifOptions = {}): Blob {
	if (!frames.length) throw new Error('No frames to encode.');

	const maxColors = Math.min(256, Math.max(2, options.maxColors ?? 256));
	const scale = options.scale ?? 1;
	const step = Math.max(1, options.frameStep ?? 1);

	const gif = GIFEncoder();
	let written = 0;

	for (let i = 0; i < frames.length; i += step) {
		const frame = frames[i];
		const scaled = scaleRgba(frame.rgba, frame.width, frame.height, scale);
		const palette = quantize(scaled.data, maxColors);
		const index = applyPalette(scaled.data, palette);
		// gifenc expects delay in milliseconds (it converts to GIF centiseconds).
		const delayMs = Math.max(20, frame.delay * step);
		gif.writeFrame(index, scaled.width, scaled.height, {
			palette,
			delay: delayMs,
			repeat: 0,
			first: written === 0
		});
		written++;
	}

	gif.finish();
	return new Blob([gif.bytes()], { type: 'image/gif' });
}
