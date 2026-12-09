/** Build JSON-LD graphs for the static site. No fabricated ratings. */

import { absoluteUrl, DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from '$lib/site';
import type { Tool } from '$lib/toolRegistry';

export type JsonLd = Record<string, unknown>;

export type FaqItem = {
	question: string;
	answer: string;
};

/** About-page FAQ copy — keep in sync with the visible FAQ UI. */
export const ABOUT_FAQS: FaqItem[] = [
	{
		question: 'Do you really hate WebP?',
		answer:
			'No. I just know a lot of people who exasperatedly say they do out of frustration when software does not support WebP. As a web developer, I am actually quite fond of WebP, as the compression is a fantastic upgrade from PNG.'
	},
	{
		question: 'Do you store my uploaded files?',
		answer:
			'No. Your files are not even uploaded. All processing is done client-side in the browser. None of your files ever touch my servers. See Privacy on the About page for the careful wording.'
	},
	{
		question: 'Can I send users of my app here to prepare files before uploading them to my app?',
		answer: 'Yes.'
	}
];

export function jsonLdScript(data: JsonLd | JsonLd[]): string {
	return JSON.stringify(data).replaceAll('<', '\\u003c');
}

/** Home: WebSite + WebApplication (free, browser-only). */
export function homeJsonLd(toolCount: number): JsonLd[] {
	const website: JsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		url: `${SITE_URL}/`,
		description: DEFAULT_DESCRIPTION,
		inLanguage: 'en'
	};

	const app: JsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: SITE_NAME,
		url: `${SITE_URL}/`,
		applicationCategory: 'UtilitiesApplication',
		operatingSystem: 'Any',
		browserRequirements: 'Requires a modern browser with JavaScript enabled.',
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD'
		},
		description: `A free, private toolbox of ${toolCount} browser tools. Files are processed locally — nothing is uploaded.`,
		featureList: [
			'Convert WebP, PNG, JPEG, AVIF and more',
			'Edit, compress, and inspect images',
			'PDF, video, GIF, and everyday utilities',
			'No accounts, uploads, watermarks, or limits'
		]
	};

	return [website, app];
}

/** About page FAQPage from the visible Q&A. */
export function faqPageJsonLd(faqs: FaqItem[] = ABOUT_FAQS): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqs.map((faq) => ({
			'@type': 'Question',
			name: faq.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: faq.answer
			}
		}))
	};
}

/** Tool breadcrumb: Home → tool. */
export function toolBreadcrumbJsonLd(tool: Tool): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{
				'@type': 'ListItem',
				position: 1,
				name: 'Home',
				item: `${SITE_URL}/`
			},
			{
				'@type': 'ListItem',
				position: 2,
				name: tool.name,
				item: absoluteUrl(tool.href.split('?')[0])
			}
		]
	};
}
