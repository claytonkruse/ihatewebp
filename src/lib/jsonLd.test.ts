import { describe, expect, it } from 'vitest';
import {
	ABOUT_FAQS,
	faqPageJsonLd,
	homeJsonLd,
	jsonLdScript,
	toolBreadcrumbJsonLd
} from './jsonLd';
import { SITE_URL } from './site';

describe('jsonLd builders', () => {
	it('escapes < in script payloads', () => {
		expect(jsonLdScript({ a: '</script>' })).toContain('\\u003c/script>');
	});

	it('builds home WebSite and WebApplication without ratings', () => {
		const graph = homeJsonLd(88);
		expect(graph).toHaveLength(2);
		expect(graph[0]['@type']).toBe('WebSite');
		expect(graph[1]['@type']).toBe('WebApplication');
		expect(JSON.stringify(graph)).not.toMatch(/AggregateRating|reviewCount/i);
		expect((graph[1].offers as { price: string }).price).toBe('0');
	});

	it('mirrors About FAQ copy into FAQPage', () => {
		const page = faqPageJsonLd();
		expect(page['@type']).toBe('FAQPage');
		const entities = page.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
		expect(entities).toHaveLength(ABOUT_FAQS.length);
		expect(entities[0].name).toBe(ABOUT_FAQS[0].question);
		expect(entities[0].acceptedAnswer.text).toBe(ABOUT_FAQS[0].answer);
	});

	it('builds tool breadcrumbs', () => {
		const crumb = toolBreadcrumbJsonLd({
			href: '/compress/',
			name: 'Compress',
			description: 'Shrink an image',
			category: 'edit',
			icon: (() => null) as never
		});
		expect(crumb['@type']).toBe('BreadcrumbList');
		const items = crumb.itemListElement as Array<{ item: string; name: string }>;
		expect(items[0].item).toBe(`${SITE_URL}/`);
		expect(items[1].item).toBe(`${SITE_URL}/compress/`);
		expect(items[1].name).toBe('Compress');
	});
});
