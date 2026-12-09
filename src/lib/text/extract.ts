const EMAIL_RE =
	/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL_RE =
	/\bhttps?:\/\/[^\s<>"'`]+|\bwww\.[^\s<>"'`]+/gi;

export type ExtractResult = {
	emails: string[];
	urls: string[];
};

function uniquePreserveOrder(values: string[]): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const value of values) {
		const key = value.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(value);
	}
	return out;
}

export function extractContacts(input: string): ExtractResult {
	const emails = uniquePreserveOrder(input.match(EMAIL_RE) ?? []);
	const urls = uniquePreserveOrder(
		(input.match(URL_RE) ?? []).map((url) => url.replace(/[.,;:!?)]+$/g, ''))
	);
	return { emails, urls };
}
