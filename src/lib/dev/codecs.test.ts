import { describe, expect, it } from 'vitest';
import {
	decodeBase64,
	decodeHtmlEntities,
	decodeUrl,
	encodeBase64,
	encodeHtmlEntities,
	encodeUrl
} from './codecs';

describe('codecs', () => {
	it('round-trips base64', () => {
		expect(decodeBase64(encodeBase64('hi 👋'))).toBe('hi 👋');
	});

	it('round-trips URL encoding', () => {
		expect(decodeUrl(encodeUrl('a b&c'))).toBe('a b&c');
	});

	it('encodes and decodes HTML entities', () => {
		expect(encodeHtmlEntities(`<a href="x">`)).toBe('&lt;a href=&quot;x&quot;&gt;');
		expect(decodeHtmlEntities('&lt;b&gt;&amp;&lt;/b&gt;')).toBe('<b>&</b>');
	});
});
