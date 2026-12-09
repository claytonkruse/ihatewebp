import { describe, expect, it } from 'vitest';
import { cleanText } from './clean';

describe('cleanText', () => {
	it('collapses spaces, drops empties and duplicates, and sorts', () => {
		const result = cleanText('  b  \n\na\nb\n  a  ', {
			removeEmptyLines: true,
			removeDuplicateLines: true,
			sortLines: true
		});
		expect(result).toBe('a\nb');
	});
});
