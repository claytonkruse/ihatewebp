import { SITE_URL } from '$lib/site';
import { collectIndexablePaths } from '$lib/seoPaths';
import { TOOLS } from '$lib/toolRegistry';

export const prerender = true;

function indexablePaths(): string[] {
	return collectIndexablePaths(TOOLS.map((tool) => tool.href));
}

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

export function GET() {
	const urls = indexablePaths()
		.map((path) => {
			const loc = escapeXml(`${SITE_URL}${path}`);
			const priority = path === '/' ? '1.0' : path === '/about/' ? '0.8' : '0.7';
			const changefreq = path === '/' ? 'weekly' : 'monthly';
			return `	<url>
		<loc>${loc}</loc>
		<changefreq>${changefreq}</changefreq>
		<priority>${priority}</priority>
	</url>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
