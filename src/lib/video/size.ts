/** Even dimensions for video encoders; optional max height scales the frame down. */
export function outputSize(
	sourceWidth: number,
	sourceHeight: number,
	maxHeight?: number
): { width: number; height: number } {
	const scale =
		maxHeight && sourceHeight > 0 ? Math.min(1, maxHeight / sourceHeight) : 1;
	return {
		width: Math.max(2, 2 * Math.round((sourceWidth * scale) / 2)),
		height: Math.max(2, 2 * Math.round((sourceHeight * scale) / 2))
	};
}

export type CropRect = {
	/** Normalized 0–1 from the left of the source frame. */
	x: number;
	/** Normalized 0–1 from the top of the source frame. */
	y: number;
	/** Normalized 0–1 width. */
	w: number;
	/** Normalized 0–1 height. */
	h: number;
};

export function clampCrop(crop: CropRect): CropRect {
	const x = Math.min(1, Math.max(0, crop.x));
	const y = Math.min(1, Math.max(0, crop.y));
	const w = Math.min(1 - x, Math.max(0.01, crop.w));
	const h = Math.min(1 - y, Math.max(0.01, crop.h));
	return { x, y, w, h };
}

export function cropSourceRect(
	videoWidth: number,
	videoHeight: number,
	crop: CropRect
): { sx: number; sy: number; sw: number; sh: number } {
	const c = clampCrop(crop);
	const sx = Math.floor(c.x * videoWidth);
	const sy = Math.floor(c.y * videoHeight);
	const sw = Math.max(2, Math.floor(c.w * videoWidth));
	const sh = Math.max(2, Math.floor(c.h * videoHeight));
	return {
		sx: Math.min(sx, videoWidth - 2),
		sy: Math.min(sy, videoHeight - 2),
		sw: Math.min(sw, videoWidth - sx),
		sh: Math.min(sh, videoHeight - sy)
	};
}
