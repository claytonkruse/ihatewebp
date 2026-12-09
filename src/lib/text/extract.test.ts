import { describe, expect, it } from 'vitest';
import { extractContacts } from './extract';

describe('extractContacts', () => {
	it('extracts unique emails and URLs', () => {
		const result = extractContacts(
			'Mail a@b.co and A@B.co. Visit https://ihatewebp.com/ and www.example.com.'
		);
		expect(result.emails).toEqual(['a@b.co']);
		expect(result.urls).toEqual(['https://ihatewebp.com/', 'www.example.com']);
	});
});
