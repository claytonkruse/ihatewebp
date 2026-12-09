export type CsvTable = {
	headers: string[];
	rows: string[][];
};

/** Parse a CSV string. Supports quoted fields and escaped quotes. */
export function parseCsv(text: string): CsvTable {
	const rows: string[][] = [];
	let row: string[] = [];
	let field = '';
	let inQuotes = false;

	const pushField = () => {
		row.push(field);
		field = '';
	};
	const pushRow = () => {
		pushField();
		// Skip completely empty trailing lines
		if (row.length === 1 && row[0] === '' && rows.length === 0) {
			row = [];
			return;
		}
		rows.push(row);
		row = [];
	};

	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		const next = text[i + 1];
		if (inQuotes) {
			if (ch === '"' && next === '"') {
				field += '"';
				i++;
			} else if (ch === '"') {
				inQuotes = false;
			} else {
				field += ch;
			}
			continue;
		}
		if (ch === '"') {
			inQuotes = true;
		} else if (ch === ',') {
			pushField();
		} else if (ch === '\n') {
			pushRow();
		} else if (ch === '\r') {
			if (next === '\n') i++;
			pushRow();
		} else {
			field += ch;
		}
	}
	if (field.length || row.length) pushRow();

	if (!rows.length) return { headers: [], rows: [] };

	const width = Math.max(...rows.map((r) => r.length));
	const normalized = rows.map((r) => {
		const copy = [...r];
		while (copy.length < width) copy.push('');
		return copy;
	});

	const headers = normalized[0].map((h, i) => h.trim() || `Column ${i + 1}`);
	return { headers, rows: normalized.slice(1) };
}

/** Trim cells and drop rows that are entirely empty. */
export function cleanCsv(table: CsvTable): CsvTable {
	const rows = table.rows
		.map((r) => r.map((c) => c.trim()))
		.filter((r) => r.some((c) => c !== ''));
	return { headers: table.headers.map((h) => h.trim()), rows };
}

export type SortDirection = 'asc' | 'desc';

function compareValues(a: string, b: string): number {
	const na = Number(a);
	const nb = Number(b);
	if (a !== '' && b !== '' && Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
	return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
}

export function sortCsv(table: CsvTable, columnIndex: number, direction: SortDirection): CsvTable {
	const rows = [...table.rows].sort((a, b) => {
		const cmp = compareValues(a[columnIndex] ?? '', b[columnIndex] ?? '');
		return direction === 'asc' ? cmp : -cmp;
	});
	return { headers: table.headers, rows };
}

export type ChartPoint = { label: string; value: number };

/** Build chart points from a numeric column, using another column (or row index) as labels. */
export function chartPoints(
	table: CsvTable,
	valueColumn: number,
	labelColumn: number | null = null,
	maxPoints = 50
): ChartPoint[] {
	const points: ChartPoint[] = [];
	for (let i = 0; i < table.rows.length && points.length < maxPoints; i++) {
		const raw = table.rows[i][valueColumn] ?? '';
		const value = Number(raw);
		if (!Number.isFinite(value)) continue;
		const label =
			labelColumn === null
				? `Row ${i + 1}`
				: (table.rows[i][labelColumn] ?? `Row ${i + 1}`) || `Row ${i + 1}`;
		points.push({ label, value });
	}
	return points;
}

export function isMostlyNumeric(table: CsvTable, columnIndex: number): boolean {
	let numeric = 0;
	let total = 0;
	for (const row of table.rows) {
		const v = (row[columnIndex] ?? '').trim();
		if (!v) continue;
		total++;
		if (Number.isFinite(Number(v))) numeric++;
	}
	return total > 0 && numeric / total >= 0.6;
}
