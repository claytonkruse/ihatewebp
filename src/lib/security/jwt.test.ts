import { describe, expect, it } from 'vitest';
import { inspectJwt } from './jwt';

function b64url(obj: unknown): string {
	const json = JSON.stringify(obj);
	return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

describe('inspectJwt', () => {
	it('decodes header, claims, and expiry', () => {
		const exp = Math.floor(Date.now() / 1000) + 3600;
		const token = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: '1', exp })}.sig`;
		const result = inspectJwt(token);
		expect(result.header.alg).toBe('HS256');
		expect(result.payload.sub).toBe('1');
		expect(result.expired).toBe(false);
		expect(result.expiresAt).toBeInstanceOf(Date);
	});

	it('rejects malformed tokens', () => {
		expect(() => inspectJwt('a.b')).toThrow(/three/);
	});
});
