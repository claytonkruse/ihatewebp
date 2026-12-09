import { describe, expect, it } from 'vitest';
import { countText } from './count';

describe('countText', () => {
	it('counts characters, words, and lines', () => {
		const stats = countText('Hello world.\nNext line');
		expect(stats.words).toBe(4);
		expect(stats.lines).toBe(2);
		expect(stats.characters).toBe('Hello world.\nNext line'.length);
		expect(stats.sentences).toBeGreaterThanOrEqual(2);
	});
});
