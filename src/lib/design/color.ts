/** Color conversions between HEX, RGB, HSL, and OKLCH. */

export type RGB = { r: number; g: number; b: number };
export type HSL = { h: number; s: number; l: number };
export type OKLCH = { l: number; c: number; h: number };

function clamp(n: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, n));
}

export function parseHex(hex: string): RGB | null {
	const cleaned = hex.trim().replace(/^#/, '');
	let full = cleaned;
	if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
		full = cleaned
			.split('')
			.map((c) => c + c)
			.join('');
	} else if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
		full = cleaned;
	} else if (/^[0-9a-fA-F]{8}$/.test(cleaned)) {
		full = cleaned.slice(0, 6);
	} else {
		return null;
	}
	return {
		r: parseInt(full.slice(0, 2), 16),
		g: parseInt(full.slice(2, 4), 16),
		b: parseInt(full.slice(4, 6), 16)
	};
}

export function rgbToHex({ r, g, b }: RGB): string {
	const to = (n: number) =>
		clamp(Math.round(n), 0, 255)
			.toString(16)
			.padStart(2, '0');
	return `#${to(r)}${to(g)}${to(b)}`;
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
	const R = r / 255;
	const G = g / 255;
	const B = b / 255;
	const max = Math.max(R, G, B);
	const min = Math.min(R, G, B);
	const l = (max + min) / 2;
	if (max === min) return { h: 0, s: 0, l: l * 100 };

	const d = max - min;
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
	let h = 0;
	switch (max) {
		case R:
			h = ((G - B) / d + (G < B ? 6 : 0)) / 6;
			break;
		case G:
			h = ((B - R) / d + 2) / 6;
			break;
		default:
			h = ((R - G) / d + 4) / 6;
	}
	return { h: h * 360, s: s * 100, l: l * 100 };
}

function hue2rgb(p: number, q: number, t: number): number {
	let T = t;
	if (T < 0) T += 1;
	if (T > 1) T -= 1;
	if (T < 1 / 6) return p + (q - p) * 6 * T;
	if (T < 1 / 2) return q;
	if (T < 2 / 3) return p + (q - p) * (2 / 3 - T) * 6;
	return p;
}

export function hslToRgb({ h, s, l }: HSL): RGB {
	const H = (((h % 360) + 360) % 360) / 360;
	const S = clamp(s, 0, 100) / 100;
	const L = clamp(l, 0, 100) / 100;
	if (S === 0) {
		const v = Math.round(L * 255);
		return { r: v, g: v, b: v };
	}
	const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
	const p = 2 * L - q;
	return {
		r: Math.round(hue2rgb(p, q, H + 1 / 3) * 255),
		g: Math.round(hue2rgb(p, q, H) * 255),
		b: Math.round(hue2rgb(p, q, H - 1 / 3) * 255)
	};
}

function srgbToLinear(c: number): number {
	const v = c / 255;
	return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
	const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
	return clamp(Math.round(v * 255), 0, 255);
}

export function rgbToOklch({ r, g, b }: RGB): OKLCH {
	const lr = srgbToLinear(r);
	const lg = srgbToLinear(g);
	const lb = srgbToLinear(b);

	const l_ = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
	const m_ = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
	const s_ = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

	const l = Math.cbrt(l_);
	const m = Math.cbrt(m_);
	const s = Math.cbrt(s_);

	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const bVal = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

	const C = Math.sqrt(a * a + bVal * bVal);
	let H = (Math.atan2(bVal, a) * 180) / Math.PI;
	if (H < 0) H += 360;

	return { l: L * 100, c: C, h: C < 1e-8 ? 0 : H };
}

export function oklchToRgb({ l, c, h }: OKLCH): RGB {
	const L = clamp(l, 0, 100) / 100;
	const C = Math.max(0, c);
	const H = (((h % 360) + 360) % 360) * (Math.PI / 180);
	const a = C * Math.cos(H);
	const bVal = C * Math.sin(H);

	const l_ = L + 0.3963377774 * a + 0.2158037573 * bVal;
	const m_ = L - 0.1055613458 * a - 0.0638541728 * bVal;
	const s_ = L - 0.0894841775 * a - 1.291485548 * bVal;

	const l3 = l_ * l_ * l_;
	const m3 = m_ * m_ * m_;
	const s3 = s_ * s_ * s_;

	const lr = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
	const lg = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
	const lb = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

	return {
		r: linearToSrgb(lr),
		g: linearToSrgb(lg),
		b: linearToSrgb(lb)
	};
}

export function formatOklch({ l, c, h }: OKLCH): string {
	return `oklch(${round(l, 2)}% ${round(c, 4)} ${round(h, 2)})`;
}

export function formatHsl({ h, s, l }: HSL): string {
	return `hsl(${round(h, 1)} ${round(s, 1)}% ${round(l, 1)}%)`;
}

export function formatRgb({ r, g, b }: RGB): string {
	return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
}

function round(n: number, digits: number): number {
	const f = 10 ** digits;
	return Math.round(n * f) / f;
}

export function normalizeRgb(r: number, g: number, b: number): RGB {
	return {
		r: clamp(Math.round(r), 0, 255),
		g: clamp(Math.round(g), 0, 255),
		b: clamp(Math.round(b), 0, 255)
	};
}
