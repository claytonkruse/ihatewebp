import { describe, expect, it } from 'vitest';
import { formatJson, formatSql, formatYaml, minifyJson, yamlToJson } from './formatters';

describe('formatters', () => {
	it('formats and minifies JSON', () => {
		expect(formatJson('{"a":1}')).toContain('\n');
		expect(minifyJson('{\n  "a": 1\n}')).toBe('{"a":1}');
	});

	it('formats YAML and converts to JSON', () => {
		const yaml = 'a: 1\nb:\n  - 2\n';
		expect(formatYaml(yaml)).toContain('a: 1');
		expect(JSON.parse(yamlToJson(yaml))).toEqual({ a: 1, b: [2] });
	});

	it('formats SQL', () => {
		const sql = formatSql('select a,b from t where a=1');
		expect(sql.toLowerCase()).toContain('select');
		expect(sql).toMatch(/\n/);
	});
});
