/** Pure helpers for on-page “Related tools” lists (no Svelte icon imports). */

export type RelatedToolLike = {
	href: string;
	name: string;
	category: string;
	popular?: boolean;
};

/** Path without query string (trailing slash preserved). */
export function pathOnly(href: string): string {
	return href.split('?')[0] ?? href;
}

/**
 * Same-category tools for on-page “Related tools” blocks.
 * Dedupes query-param variants (e.g. letterbox square) and prefers popular tools.
 */
export function relatedToolsFromList<T extends RelatedToolLike>(
	tools: readonly T[],
	category: string,
	currentHref: string,
	limit = 6
): T[] {
	const current = pathOnly(currentHref);
	const seen = new Set<string>();
	const same: T[] = [];
	for (const tool of tools) {
		if (tool.category !== category) continue;
		const path = pathOnly(tool.href);
		if (path === current || seen.has(path)) continue;
		seen.add(path);
		same.push(tool);
	}
	same.sort(
		(a, b) => Number(!!b.popular) - Number(!!a.popular) || a.name.localeCompare(b.name)
	);
	return same.slice(0, limit);
}
