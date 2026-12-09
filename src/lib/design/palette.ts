import { hslToRgb, rgbToHex, rgbToHsl, type HSL, type RGB } from './color';

export type PaletteHarmony =
	| 'complementary'
	| 'analogous'
	| 'triadic'
	| 'split-complementary'
	| 'tetradic'
	| 'shades'
	| 'tints';

export type PaletteSwatch = { label: string; hex: string; rgb: RGB; hsl: HSL };

function wrapHue(h: number): number {
	return ((h % 360) + 360) % 360;
}

function fromHsl(h: number, s: number, l: number, label: string): PaletteSwatch {
	const hsl = { h: wrapHue(h), s: Math.min(100, Math.max(0, s)), l: Math.min(100, Math.max(0, l)) };
	const rgb = hslToRgb(hsl);
	return { label, hex: rgbToHex(rgb), rgb, hsl };
}

/** Build a color scheme from a base RGB color. */
export function generatePalette(base: RGB, harmony: PaletteHarmony): PaletteSwatch[] {
	const { h, s, l } = rgbToHsl(base);
	const baseSwatch = fromHsl(h, s, l, 'Base');

	switch (harmony) {
		case 'complementary':
			return [baseSwatch, fromHsl(h + 180, s, l, 'Complement')];
		case 'analogous':
			return [
				fromHsl(h - 30, s, l, 'Analog −30°'),
				baseSwatch,
				fromHsl(h + 30, s, l, 'Analog +30°')
			];
		case 'triadic':
			return [
				baseSwatch,
				fromHsl(h + 120, s, l, 'Triadic +120°'),
				fromHsl(h + 240, s, l, 'Triadic +240°')
			];
		case 'split-complementary':
			return [
				baseSwatch,
				fromHsl(h + 150, s, l, 'Split +150°'),
				fromHsl(h + 210, s, l, 'Split +210°')
			];
		case 'tetradic':
			return [
				baseSwatch,
				fromHsl(h + 90, s, l, 'Tetra +90°'),
				fromHsl(h + 180, s, l, 'Tetra +180°'),
				fromHsl(h + 270, s, l, 'Tetra +270°')
			];
		case 'shades':
			return [
				fromHsl(h, s, Math.min(95, l + 30), 'Tint'),
				fromHsl(h, s, Math.min(90, l + 15), 'Light'),
				baseSwatch,
				fromHsl(h, s, Math.max(10, l - 15), 'Dark'),
				fromHsl(h, s, Math.max(5, l - 30), 'Shade')
			];
		case 'tints':
			return [0, 0.25, 0.5, 0.75, 1].map((t, i) =>
				fromHsl(h, s * (1 - t), l + (100 - l) * t, i === 0 ? 'Base' : `Tint ${i}`)
			);
		default:
			return [baseSwatch];
	}
}
