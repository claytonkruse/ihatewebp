import { describe, expect, it } from 'vitest';
import { diffText, summarizeDiff } from './diff';

describe('diffText', () => {
	it('marks added and removed lines', () => {
		const lines = diffText('one\ntwo\n', 'one\nthree\n');
		expect(lines.some((l) => l.removed && l.value.includes('two'))).toBe(true);
		expect(lines.some((l) => l.added && l.value.includes('three'))).toBe(true);
	});
});

describe('summarizeDiff', () => {
	it('counts changed lines', () => {
		const summary = summarizeDiff(diffText('a\nb\n', 'a\nc\n'));
		expect(summary.added).toBeGreaterThan(0);
		expect(summary.removed).toBeGreaterThan(0);
	});
});
