export type GradientType = 'linear' | 'radial';

export type GradientStop = { color: string; position: number };

export function buildGradientCss(
	type: GradientType,
	angle: number,
	stops: GradientStop[]
): string {
	const sorted = [...stops].sort((a, b) => a.position - b.position);
	const stopCss = sorted
		.map((s) => `${s.color.trim()} ${Math.round(s.position)}%`)
		.join(', ');
	if (type === 'radial') return `radial-gradient(circle, ${stopCss})`;
	return `linear-gradient(${Math.round(angle)}deg, ${stopCss})`;
}

export type ShadowOptions = {
	offsetX: number;
	offsetY: number;
	blur: number;
	spread: number;
	color: string;
	inset: boolean;
};

export function buildBoxShadowCss(opts: ShadowOptions): string {
	const parts = [
		opts.inset ? 'inset' : null,
		`${opts.offsetX}px`,
		`${opts.offsetY}px`,
		`${opts.blur}px`,
		`${opts.spread}px`,
		opts.color.trim()
	].filter(Boolean);
	return parts.join(' ');
}

export type BorderRadiusOptions = {
	tl: number;
	tr: number;
	br: number;
	bl: number;
	unit: 'px' | '%' | 'rem';
};

export function buildBorderRadiusCss(opts: BorderRadiusOptions): string {
	const { tl, tr, br, bl, unit } = opts;
	if (tl === tr && tr === br && br === bl) return `${tl}${unit}`;
	return `${tl}${unit} ${tr}${unit} ${br}${unit} ${bl}${unit}`;
}
