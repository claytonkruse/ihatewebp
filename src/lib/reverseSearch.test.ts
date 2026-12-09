import { describe, expect, it } from 'vitest';
import { REVERSE_SEARCH_ENGINES, buildReverseSearchLinks, isHttpUrl } from './reverseSearch';

describe('isHttpUrl', () => {
	it('accepts http and https', () => {
		expect(isHttpUrl('https://example.com/a.jpg')).toBe(true);
		expect(isHttpUrl('http://cdn.example/x.png')).toBe(true);
	});

	it('rejects blank and non-http schemes', () => {
		expect(isHttpUrl('')).toBe(false);
		expect(isHttpUrl('ftp://example.com/a.jpg')).toBe(false);
		expect(isHttpUrl('not a url')).toBe(false);
	});
});

describe('buildReverseSearchLinks', () => {
	it('returns one link per engine for a valid URL', () => {
		const links = buildReverseSearchLinks('https://example.com/photo.jpg');
		expect(links).toHaveLength(REVERSE_SEARCH_ENGINES.length);
		const ids = links.map((l) => l.id);
		expect(ids).toContain('google');
		expect(ids).toContain('tineye');
		expect(ids).toContain('saucenao');
		expect(ids).toContain('tracemoe');
		expect(ids).toContain('alamy');
		for (const link of links) {
			expect(link.href).toContain(encodeURIComponent('https://example.com/photo.jpg'));
		}
	});

	it('returns no links for an invalid URL', () => {
		expect(buildReverseSearchLinks('oops')).toEqual([]);
	});
});
