import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
	it('renders headings and emphasis', () => {
		const html = renderMarkdown('# Title\n\nHello **world**');
		expect(html).toContain('<h1');
		expect(html).toContain('<strong>world</strong>');
	});
});
