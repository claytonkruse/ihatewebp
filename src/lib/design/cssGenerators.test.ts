import { describe, expect, it } from 'vitest';
import { buildBorderRadiusCss, buildBoxShadowCss, buildGradientCss } from './cssGenerators';

describe('css generators', () => {
	it('builds a linear gradient', () => {
		expect(
			buildGradientCss('linear', 90, [
				{ color: '#000', position: 0 },
				{ color: '#fff', position: 100 }
			])
		).toBe('linear-gradient(90deg, #000 0%, #fff 100%)');
	});

	it('builds a radial gradient', () => {
		expect(
			buildGradientCss('radial', 0, [
				{ color: 'red', position: 0 },
				{ color: 'blue', position: 100 }
			])
		).toBe('radial-gradient(circle, red 0%, blue 100%)');
	});

	it('builds box-shadow including inset', () => {
		expect(
			buildBoxShadowCss({
				offsetX: 1,
				offsetY: 2,
				blur: 3,
				spread: 4,
				color: '#000',
				inset: true
			})
		).toBe('inset 1px 2px 3px 4px #000');
	});

	it('collapses equal border radii', () => {
		expect(buildBorderRadiusCss({ tl: 8, tr: 8, br: 8, bl: 8, unit: 'px' })).toBe('8px');
		expect(buildBorderRadiusCss({ tl: 1, tr: 2, br: 3, bl: 4, unit: '%' })).toBe(
			'1% 2% 3% 4%'
		);
	});
});
