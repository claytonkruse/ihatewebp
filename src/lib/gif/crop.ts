import type { GifFrame } from './types';

export type PixelCrop = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export function clampPixelCrop(
	crop: PixelCrop,
	frameWidth: number,
	frameHeight: number
): PixelCrop {
	const x = Math.min(frameWidth - 1, Math.max(0, Math.floor(crop.x)));
	const y = Math.min(frameHeight - 1, Math.max(0, Math.floor(crop.y)));
	const width = Math.min(frameWidth - x, Math.max(1, Math.floor(crop.width)));
	const height = Math.min(frameHeight - y, Math.max(1, Math.floor(crop.height)));
	return { x, y, width, height };
}

/** Crop every frame to the same pixel rectangle. */
export function cropGifFrames(frames: GifFrame[], crop: PixelCrop): GifFrame[] {
	if (!frames.length) return [];
	const { width: fw, height: fh } = frames[0];
	const c = clampPixelCrop(crop, fw, fh);

	return frames.map((frame) => {
		const rgba = new Uint8ClampedArray(c.width * c.height * 4);
		for (let row = 0; row < c.height; row++) {
			const srcStart = ((c.y + row) * fw + c.x) * 4;
			const dstStart = row * c.width * 4;
			rgba.set(frame.rgba.subarray(srcStart, srcStart + c.width * 4), dstStart);
		}
		return { rgba, width: c.width, height: c.height, delay: frame.delay };
	});
}
