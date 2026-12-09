/** Finds settings that make an image fit under a size limit. */

export type FitResult = {
	height: number;
	/** 0 to 1, or 1 for lossless formats. */
	quality: number;
	bytes: number;
	fits: boolean;
};

type FitOptions = {
	maxBytes: number;
	/** The tallest the image may be. */
	startHeight: number;
	/** False for formats with no quality setting, such as PNG. */
	lossy: boolean;
	/** Encodes the image at this height and quality and returns its size in bytes. */
	size: (height: number, quality: number) => Promise<number>;
	minHeight?: number;
};

const MAX_QUALITY = 0.92;
const MIN_QUALITY = 0.3;

/** Size in bytes of the data in a base64 data URL. */
export function dataUrlBytes(dataURL: string): number {
	const base64 = dataURL.slice(dataURL.indexOf(',') + 1);
	const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
	return Math.floor((base64.length * 3) / 4) - padding;
}

/**
 * Keeps the highest quality that fits at the original height. If even the lowest quality is too
 * big, it shrinks the image a little and tries again.
 */
export async function fitUnderSize(opts: FitOptions): Promise<FitResult> {
	const { maxBytes, lossy, size } = opts;
	const minHeight = opts.minHeight ?? 64;
	let height = Math.max(minHeight, Math.round(opts.startHeight));

	for (;;) {
		const best = lossy ? MAX_QUALITY : 1;
		const bestBytes = await size(height, best);
		if (bestBytes <= maxBytes) return { height, quality: best, bytes: bestBytes, fits: true };

		if (lossy) {
			const worstBytes = await size(height, MIN_QUALITY);
			if (worstBytes <= maxBytes) {
				let low = MIN_QUALITY;
				let high = MAX_QUALITY;
				let found = { quality: low, bytes: worstBytes };
				for (let i = 0; i < 6; i++) {
					const mid = (low + high) / 2;
					const bytes = await size(height, mid);
					if (bytes <= maxBytes) {
						found = { quality: mid, bytes };
						low = mid;
					} else {
						high = mid;
					}
				}
				return { height, ...found, fits: true };
			}
		}

		if (height <= minHeight) {
			return {
				height,
				quality: lossy ? MIN_QUALITY : 1,
				bytes: lossy ? await size(height, MIN_QUALITY) : bestBytes,
				fits: false
			};
		}
		height = Math.max(minHeight, Math.floor(height * 0.85));
	}
}
