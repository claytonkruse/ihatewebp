import { describe, expect, it } from 'vitest';
import { relatedToolsFromList } from './relatedTools';

const sample = [
	{ href: '/compress/', name: 'Compress', category: 'edit', popular: true },
	{ href: '/crop/', name: 'Crop', category: 'edit', popular: true },
	{ href: '/ascii/', name: 'ASCII Art', category: 'edit' },
	{ href: '/letterbox/', name: 'Letterbox', category: 'edit' },
	{ href: '/letterbox/?w=1&h=1', name: 'Square Image', category: 'edit' },
	{ href: '/convert/png/', name: 'To PNG', category: 'convert', popular: true }
] as const;

describe('relatedToolsFromList', () => {
	it('returns same-category tools excluding the current path', () => {
		const related = relatedToolsFromList(sample, 'edit', '/compress/', 6);
		expect(related.length).toBeGreaterThan(0);
		expect(related.every((t) => t.category === 'edit')).toBe(true);
		expect(related.every((t) => !t.href.startsWith('/compress/'))).toBe(true);
	});

	it('dedupes letterbox query variants', () => {
		const related = relatedToolsFromList(sample, 'edit', '/letterbox/', 20);
		const letterboxHits = related.filter((t) => t.href.split('?')[0] === '/letterbox/');
		expect(letterboxHits).toHaveLength(0);
		const fromAscii = relatedToolsFromList(sample, 'edit', '/ascii/', 20);
		expect(fromAscii.filter((t) => t.href.split('?')[0] === '/letterbox/')).toHaveLength(1);
	});

	it('prefers popular tools earlier', () => {
		const related = relatedToolsFromList(sample, 'edit', '/ascii/', 6);
		expect(related[0]?.popular).toBe(true);
	});
});
