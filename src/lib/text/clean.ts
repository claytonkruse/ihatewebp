export type CleanOptions = {
	collapseSpaces?: boolean;
	removeEmptyLines?: boolean;
	removeDuplicateLines?: boolean;
	sortLines?: boolean;
	sortDescending?: boolean;
};

export function cleanText(input: string, options: CleanOptions = {}): string {
	let lines = input.replace(/\r\n/g, '\n').split('\n');

	if (options.collapseSpaces !== false) {
		lines = lines.map((line) => line.replace(/[ \t]+/g, ' ').trim());
	}

	if (options.removeEmptyLines) {
		lines = lines.filter((line) => line.length > 0);
	}

	if (options.removeDuplicateLines) {
		const seen = new Set<string>();
		lines = lines.filter((line) => {
			if (seen.has(line)) return false;
			seen.add(line);
			return true;
		});
	}

	if (options.sortLines) {
		lines = [...lines].sort((a, b) => a.localeCompare(b));
		if (options.sortDescending) lines.reverse();
	}

	return lines.join('\n');
}
