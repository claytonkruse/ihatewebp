import { describe, expect, it } from 'vitest';
import { hashText, hmacText } from './hash';

describe('hashText', () => {
	it('hashes with SHA-256', async () => {
		const digest = await hashText('abc', 'SHA-256');
		expect(digest).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
	});
});

describe('hmacText', () => {
	it('computes an HMAC', async () => {
		const digest = await hmacText('message', 'key', 'SHA-256');
		expect(digest).toHaveLength(64);
		expect(digest).toMatch(/^[0-9a-f]+$/);
	});
});
