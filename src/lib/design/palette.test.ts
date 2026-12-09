import { describe, expect, it } from 'vitest';
import { generatePalette } from './palette';

describe('generatePalette', () => {
	const base = { r: 59, g: 130, b: 246 };

	it('builds complementary pair', () => {
		const swatches = generatePalette(base, 'complementary');
		expect(swatches).toHaveLength(2);
		expect(swatches[0].label).toBe('Base');
	});

	it('builds triadic trio', () => {
		expect(generatePalette(base, 'triadic')).toHaveLength(3);
	});

	it('builds shades with five steps', () => {
		expect(generatePalette(base, 'shades')).toHaveLength(5);
	});
});
