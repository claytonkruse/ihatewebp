import { describe, expect, it } from 'vitest';
import { buildJsonTree, parseJsonText } from './jsonTree';

describe('jsonTree', () => {
	it('parses valid JSON', () => {
		const result = parseJsonText('{"a":1}');
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.value).toEqual({ a: 1 });
	});

	it('rejects invalid JSON', () => {
		const result = parseJsonText('{');
		expect(result.ok).toBe(false);
	});

	it('builds a tree with children', () => {
		const tree = buildJsonTree({ hello: [true, null] });
		expect(tree.kind).toBe('object');
		expect(tree.children?.[0].key).toBe('hello');
		expect(tree.children?.[0].kind).toBe('array');
		expect(tree.children?.[0].children).toHaveLength(2);
	});
});
