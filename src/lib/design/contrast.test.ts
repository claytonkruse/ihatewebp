import { describe, expect, it } from 'vitest';
import { contrastRatio, evaluateContrast } from './contrast';

describe('contrast', () => {
	it('gives max ratio for black on white', () => {
		const ratio = contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
		expect(ratio).toBeCloseTo(21, 1);
	});

	it('marks black on white as AAA', () => {
		const result = evaluateContrast({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
		expect(result.normal).toBe('AAA');
		expect(result.large).toBe('AAA');
	});

	it('fails light gray on white for normal text', () => {
		const result = evaluateContrast({ r: 200, g: 200, b: 200 }, { r: 255, g: 255, b: 255 });
		expect(result.normal).toBe('fail');
	});
});
