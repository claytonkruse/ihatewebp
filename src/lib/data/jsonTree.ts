export type JsonNodeKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';

export type JsonTreeNode = {
	key: string;
	kind: JsonNodeKind;
	preview: string;
	children?: JsonTreeNode[];
	value?: string | number | boolean | null;
};

export function jsonKind(value: unknown): JsonNodeKind {
	if (value === null) return 'null';
	if (Array.isArray(value)) return 'array';
	const t = typeof value;
	if (t === 'string' || t === 'number' || t === 'boolean') return t;
	return 'object';
}

function previewValue(value: unknown): string {
	const kind = jsonKind(value);
	switch (kind) {
		case 'null':
			return 'null';
		case 'boolean':
		case 'number':
			return String(value);
		case 'string': {
			const s = String(value);
			return s.length > 80 ? `"${s.slice(0, 77)}…"` : JSON.stringify(s);
		}
		case 'array':
			return `Array(${(value as unknown[]).length})`;
		case 'object':
			return `Object(${Object.keys(value as object).length})`;
	}
}

/** Build a browsable tree from any JSON value. */
export function buildJsonTree(value: unknown, key = 'root'): JsonTreeNode {
	const kind = jsonKind(value);
	if (kind === 'object') {
		const obj = value as Record<string, unknown>;
		return {
			key,
			kind,
			preview: previewValue(value),
			children: Object.keys(obj).map((k) => buildJsonTree(obj[k], k))
		};
	}
	if (kind === 'array') {
		const arr = value as unknown[];
		return {
			key,
			kind,
			preview: previewValue(value),
			children: arr.map((item, i) => buildJsonTree(item, String(i)))
		};
	}
	return {
		key,
		kind,
		preview: previewValue(value),
		value: value as string | number | boolean | null
	};
}

export function parseJsonText(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
	try {
		return { ok: true, value: JSON.parse(text) };
	} catch (e) {
		return { ok: false, error: e instanceof Error ? e.message : 'Invalid JSON' };
	}
}
