import { describe, expect, it } from 'vitest';
import { chunkPages, parsePageRanges } from './ranges';

describe('parsePageRanges', () => {
	it('parses singles and ranges', () => {
		expect(parsePageRanges('1,3-5,8', 10)).toEqual([1, 3, 4, 5, 8]);
	});

	it('swaps inverted ranges and drops duplicates', () => {
		expect(parsePageRanges('5-3,3,4', 6)).toEqual([3, 4, 5]);
	});

	it('rejects empty input', () => {
		expect(() => parsePageRanges('  ', 3)).toThrow(/at least one page/);
	});

	it('rejects out-of-range pages', () => {
		expect(() => parsePageRanges('1,9', 5)).toThrow(/outside/);
	});

	it('rejects junk tokens', () => {
		expect(() => parsePageRanges('1,abc', 5)).toThrow(/Invalid page token/);
	});
});

describe('chunkPages', () => {
	it('splits into single-page groups by default', () => {
		expect(chunkPages(3)).toEqual([[1], [2], [3]]);
	});

	it('groups by size', () => {
		expect(chunkPages(5, 2)).toEqual([[1, 2], [3, 4], [5]]);
	});
});
