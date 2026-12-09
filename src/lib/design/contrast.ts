import type { RGB } from './color';

/** Relative luminance per WCAG 2 (sRGB). */
export function relativeLuminance({ r, g, b }: RGB): number {
	const channel = (c: number) => {
		const v = c / 255;
		return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
	};
	return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Contrast ratio of two colors (always >= 1). */
export function contrastRatio(a: RGB, b: RGB): number {
	const L1 = relativeLuminance(a);
	const L2 = relativeLuminance(b);
	const lighter = Math.max(L1, L2);
	const darker = Math.min(L1, L2);
	return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = 'AAA' | 'AA' | 'fail';

export type ContrastResult = {
	ratio: number;
	normal: WcagLevel;
	large: WcagLevel;
	ui: WcagLevel;
};

function level(ratio: number, aa: number, aaa: number): WcagLevel {
	if (ratio >= aaa) return 'AAA';
	if (ratio >= aa) return 'AA';
	return 'fail';
}

/** WCAG 2.x text and UI component thresholds. */
export function evaluateContrast(fg: RGB, bg: RGB): ContrastResult {
	const ratio = contrastRatio(fg, bg);
	return {
		ratio,
		normal: level(ratio, 4.5, 7),
		large: level(ratio, 3, 4.5),
		ui: level(ratio, 3, 3)
	};
}

export function formatRatio(ratio: number): string {
	return `${ratio.toFixed(2)}:1`;
}
