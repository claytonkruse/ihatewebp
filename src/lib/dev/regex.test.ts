import { describe, expect, it } from 'vitest';
import { testRegex } from './regex';

describe('testRegex', () => {
	it('finds all matches', () => {
		const result = testRegex('\\d+', 'g', 'a1 b22');
		expect(result.ok).toBe(true);
		expect(result.matches.map((m) => m.match)).toEqual(['1', '22']);
	});

	it('reports invalid patterns', () => {
		const result = testRegex('(', '', 'x');
		expect(result.ok).toBe(false);
		expect(result.error).toBeTruthy();
	});
});
