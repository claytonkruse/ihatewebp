import { diffLines, type Change } from 'diff';

export type DiffLine = {
	value: string;
	added: boolean;
	removed: boolean;
};

export function diffText(a: string, b: string): DiffLine[] {
	const changes: Change[] = diffLines(a, b);
	return changes.map((change) => ({
		value: change.value.replace(/\n$/, change.value.endsWith('\n') ? '\n' : ''),
		added: Boolean(change.added),
		removed: Boolean(change.removed)
	}));
}

export function summarizeDiff(lines: DiffLine[]): { added: number; removed: number } {
	let added = 0;
	let removed = 0;
	for (const line of lines) {
		const count = line.value.split('\n').filter((part, i, arr) => part.length > 0 || i < arr.length - 1)
			.length;
		if (line.added) added += count;
		if (line.removed) removed += count;
	}
	return { added, removed };
}
