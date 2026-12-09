import { describe, expect, it } from 'vitest';
import { generateNanoId, generateNanoIds, generateUuid, generateUuids } from './ids';

describe('uuid helpers', () => {
	it('creates v4 and v7 ids', () => {
		expect(generateUuid('v4')).toMatch(
			/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
		);
		expect(generateUuid('v7')).toMatch(
			/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
		);
		expect(generateUuids(3)).toHaveLength(3);
	});
});

describe('nanoid helpers', () => {
	it('creates ids of the requested size', () => {
		expect(generateNanoId(12)).toHaveLength(12);
		expect(generateNanoIds(2, 8, 'abc')).toHaveLength(2);
		expect(generateNanoIds(2, 8, 'abc')[0]).toMatch(/^[abc]+$/);
	});
});
