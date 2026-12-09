export type RegexMatch = {
	match: string;
	index: number;
	groups: string[];
	namedGroups: Record<string, string>;
};

export type RegexTestResult = {
	ok: boolean;
	error: string | null;
	matches: RegexMatch[];
	flags: string;
};

export function testRegex(pattern: string, flags: string, input: string): RegexTestResult {
	if (!pattern) {
		return { ok: false, error: 'Enter a regular expression.', matches: [], flags };
	}

	let re: RegExp;
	try {
		re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid regular expression.',
			matches: [],
			flags
		};
	}

	const matches: RegexMatch[] = [];
	for (const match of input.matchAll(re)) {
		matches.push({
			match: match[0],
			index: match.index ?? 0,
			groups: match.slice(1).map((g) => g ?? ''),
			namedGroups: { ...(match.groups ?? {}) }
		});
	}

	return { ok: true, error: null, matches, flags: re.flags };
}
