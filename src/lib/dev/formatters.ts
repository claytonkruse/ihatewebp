import { dump, load } from 'js-yaml';
import { format as formatSqlQuery } from 'sql-formatter';

export function formatJson(text: string, indent = 2): string {
	const value = JSON.parse(text);
	return JSON.stringify(value, null, indent);
}

export function minifyJson(text: string): string {
	return JSON.stringify(JSON.parse(text));
}

export function formatYaml(text: string): string {
	const value = load(text);
	return dump(value, { lineWidth: 80, noRefs: true });
}

export function yamlToJson(text: string, indent = 2): string {
	const value = load(text);
	return JSON.stringify(value, null, indent);
}

export function formatSql(text: string): string {
	return formatSqlQuery(text, { language: 'sql' });
}
