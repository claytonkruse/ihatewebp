export type CropRect = { x: number; y: number; width: number; height: number };

export function normalizeCrop(
	rect: CropRect,
	imageWidth: number,
	imageHeight: number
): CropRect {
	const x = Math.max(0, Math.min(imageWidth - 1, Math.round(rect.x)));
	const y = Math.max(0, Math.min(imageHeight - 1, Math.round(rect.y)));
	const width = Math.max(1, Math.min(imageWidth - x, Math.round(rect.width)));
	const height = Math.max(1, Math.min(imageHeight - y, Math.round(rect.height)));
	return { x, y, width, height };
}

export function sizeFromPercent(
	originalWidth: number,
	originalHeight: number,
	widthPercent?: number,
	heightPercent?: number
): { width: number; height: number } {
	const wp = widthPercent ?? heightPercent ?? 100;
	const hp = heightPercent ?? widthPercent ?? 100;
	return {
		width: Math.max(1, Math.round((originalWidth * wp) / 100)),
		height: Math.max(1, Math.round((originalHeight * hp) / 100))
	};
}

export function applyAdjustments(
	data: Uint8ClampedArray,
	brightness: number,
	contrast: number,
	saturation: number
) {
	const b = brightness / 100;
	const c = (contrast + 100) / 100;
	const s = (saturation + 100) / 100;
	for (let i = 0; i < data.length; i += 4) {
		let r = data[i] / 255;
		let g = data[i + 1] / 255;
		let bl = data[i + 2] / 255;
		r = (r - 0.5) * c + 0.5 + b;
		g = (g - 0.5) * c + 0.5 + b;
		bl = (bl - 0.5) * c + 0.5 + b;
		const gray = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
		r = gray + (r - gray) * s;
		g = gray + (g - gray) * s;
		bl = gray + (bl - gray) * s;
		data[i] = Math.min(255, Math.max(0, Math.round(r * 255)));
		data[i + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
		data[i + 2] = Math.min(255, Math.max(0, Math.round(bl * 255)));
	}
}

export function applyGrayscale(data: Uint8ClampedArray) {
	for (let i = 0; i < data.length; i += 4) {
		const v = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
		data[i] = data[i + 1] = data[i + 2] = v;
	}
}

export function applySepia(data: Uint8ClampedArray) {
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i];
		const g = data[i + 1];
		const b = data[i + 2];
		data[i] = Math.min(255, 0.393 * r + 0.769 * g + 0.189 * b);
		data[i + 1] = Math.min(255, 0.349 * r + 0.686 * g + 0.168 * b);
		data[i + 2] = Math.min(255, 0.272 * r + 0.534 * g + 0.131 * b);
	}
}

export function convolve(
	src: Uint8ClampedArray,
	dst: Uint8ClampedArray,
	width: number,
	height: number,
	kernel: number[],
	divisor?: number
) {
	const k = Math.sqrt(kernel.length) | 0;
	const half = (k / 2) | 0;
	const div = divisor ?? (kernel.reduce((a, b) => a + b, 0) || 1);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			let r = 0,
				g = 0,
				b = 0;
			for (let ky = 0; ky < k; ky++) {
				for (let kx = 0; kx < k; kx++) {
					const ix = Math.min(width - 1, Math.max(0, x + kx - half));
					const iy = Math.min(height - 1, Math.max(0, y + ky - half));
					const i = (iy * width + ix) * 4;
					const kv = kernel[ky * k + kx];
					r += src[i] * kv;
					g += src[i + 1] * kv;
					b += src[i + 2] * kv;
				}
			}
			const o = (y * width + x) * 4;
			dst[o] = Math.min(255, Math.max(0, r / div));
			dst[o + 1] = Math.min(255, Math.max(0, g / div));
			dst[o + 2] = Math.min(255, Math.max(0, b / div));
			dst[o + 3] = src[o + 3];
		}
	}
}

export const BLUR_KERNEL = [1, 2, 1, 2, 4, 2, 1, 2, 1];
export const SHARPEN_KERNEL = [0, -1, 0, -1, 5, -1, 0, -1, 0];

export function imageToAscii(
	data: Uint8ClampedArray,
	width: number,
	height: number,
	cols: number = 80
): string {
	const charset = ' .:-=+*#%@';
	const rows = Math.max(1, Math.round((cols * height) / width / 2));
	const lines: string[] = [];
	for (let y = 0; y < rows; y++) {
		let line = '';
		for (let x = 0; x < cols; x++) {
			const sx = Math.min(width - 1, Math.floor((x * width) / cols));
			const sy = Math.min(height - 1, Math.floor((y * height) / rows));
			const i = (sy * width + sx) * 4;
			const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
			line += charset[Math.min(charset.length - 1, Math.floor(lum * charset.length))];
		}
		lines.push(line);
	}
	return lines.join('\n');
}

export type PaletteColor = { hex: string; count: number };

export function extractPalette(data: Uint8ClampedArray, maxColors: number = 8): PaletteColor[] {
	const buckets = new Map<string, number>();
	for (let i = 0; i < data.length; i += 16) {
		const r = data[i] >> 4;
		const g = data[i + 1] >> 4;
		const b = data[i + 2] >> 4;
		const key = `${r},${g},${b}`;
		buckets.set(key, (buckets.get(key) ?? 0) + 1);
	}
	return [...buckets.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, maxColors)
		.map(([key, count]) => {
			const [r, g, b] = key.split(',').map((n) => parseInt(n, 10) * 17);
			const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
			return { hex, count };
		});
}

export function elaDiff(
	original: Uint8ClampedArray,
	resaved: Uint8ClampedArray,
	scale: number = 10
): Uint8ClampedArray {
	const out = new Uint8ClampedArray(original.length);
	for (let i = 0; i < original.length; i += 4) {
		out[i] = Math.min(255, Math.abs(original[i] - resaved[i]) * scale);
		out[i + 1] = Math.min(255, Math.abs(original[i + 1] - resaved[i + 1]) * scale);
		out[i + 2] = Math.min(255, Math.abs(original[i + 2] - resaved[i + 2]) * scale);
		out[i + 3] = 255;
	}
	return out;
}
