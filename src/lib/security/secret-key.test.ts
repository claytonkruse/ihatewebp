import { describe, expect, it } from 'vitest';
import { generateSecretKey } from './secret-key';

describe('generateSecretKey', () => {
	it('returns 256-bit encodings by default', () => {
		const key = generateSecretKey();
		expect(key.hex).toHaveLength(64);
		expect(key.hex).toMatch(/^[0-9a-f]+$/);
		expect(atob(key.base64).length).toBe(32);
		expect(key.base64url).not.toMatch(/[+/=]/);
	});

	it('rejects invalid lengths', () => {
		expect(() => generateSecretKey(0)).toThrow(RangeError);
	});
});
