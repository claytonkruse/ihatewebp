/**
 * Parse a page-range string like "1,3-5,8" into 1-based page numbers.
 * Throws if the expression is empty, out of range, or malformed.
 */
export function parsePageRanges(input: string, pageCount: number): number[] {
	if (!Number.isInteger(pageCount) || pageCount < 1) {
		throw new RangeError('PDF has no pages.');
	}

	const trimmed = input.trim();
	if (!trimmed) throw new Error('Enter at least one page number or range.');

	const seen = new Set<number>();
	const pages: number[] = [];

	for (const part of trimmed.split(',')) {
		const token = part.trim();
		if (!token) continue;

		const range = /^(\d+)\s*-\s*(\d+)$/.exec(token);
		if (range) {
			let start = Number(range[1]);
			let end = Number(range[2]);
			if (start > end) [start, end] = [end, start];
			for (let n = start; n <= end; n++) addPage(n);
			continue;
		}

		if (!/^\d+$/.test(token)) {
			throw new Error(`Invalid page token "${token}". Use numbers like 1 or ranges like 2-4.`);
		}
		addPage(Number(token));
	}

	if (!pages.length) throw new Error('Enter at least one page number or range.');
	return pages;

	function addPage(n: number) {
		if (!Number.isInteger(n) || n < 1 || n > pageCount) {
			throw new RangeError(`Page ${n} is outside 1–${pageCount}.`);
		}
		if (!seen.has(n)) {
			seen.add(n);
			pages.push(n);
		}
	}
}

/** Split every page into its own 1-page group, or group by a size. */
export function chunkPages(pageCount: number, pagesPerFile = 1): number[][] {
	if (!Number.isInteger(pageCount) || pageCount < 1) {
		throw new RangeError('PDF has no pages.');
	}
	if (!Number.isInteger(pagesPerFile) || pagesPerFile < 1) {
		throw new RangeError('Pages per file must be at least 1.');
	}

	const groups: number[][] = [];
	for (let start = 1; start <= pageCount; start += pagesPerFile) {
		const end = Math.min(start + pagesPerFile - 1, pageCount);
		const group: number[] = [];
		for (let n = start; n <= end; n++) group.push(n);
		groups.push(group);
	}
	return groups;
}
