/** Build deep-links for reverse image search engines from a public image URL. */

export type SearchEngine = {
	id: string;
	name: string;
	/** Short note shown under the link. */
	note?: string;
	/** Build the search URL for an absolute image URL. */
	url: (imageUrl: string) => string;
};

export const REVERSE_SEARCH_ENGINES: SearchEngine[] = [
	{
		id: 'google',
		name: 'Google',
		note: 'Also lists larger copies of the same image.',
		url: (imageUrl) => `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'bing',
		name: 'Bing',
		url: (imageUrl) =>
			`https://www.bing.com/images/search?view=detailv2&iss=sbi&form=SBIVSP&sbisrc=UrlPaste&q=imgurl:${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'yandex',
		name: 'Yandex',
		url: (imageUrl) =>
			`https://yandex.com/images/search?rpt=imageview&url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'tineye',
		name: 'TinEye',
		note: 'Also lists larger copies of the same image.',
		url: (imageUrl) => `https://tineye.com/search?url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'baidu',
		name: 'Baidu',
		url: (imageUrl) =>
			`https://graph.baidu.com/details?isfromtusoupc=1&tn=pc&carousel=0&image=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'karmadecay',
		name: 'KarmaDecay',
		note: 'Reddit. The site is often offline; try RepostSleuth if it fails.',
		url: (imageUrl) =>
			`https://karmadecay.com/search?kdtoolpin=bookmarklet&q=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'repostsleuth',
		name: 'RepostSleuth',
		note: 'Reddit. Opens the search page; paste the image URL or upload there if needed.',
		url: (imageUrl) => `https://www.repostsleuth.com/search?url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'iqdb',
		name: 'iqdb',
		url: (imageUrl) => `https://iqdb.org/?url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'saucenao',
		name: 'SauceNAO',
		url: (imageUrl) => `https://saucenao.com/search.php?db=999&url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'ascii2d',
		name: 'ascii2d',
		url: (imageUrl) => `https://ascii2d.net/search/url/${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'tracemoe',
		name: 'trace.moe',
		note: 'Anime scene search.',
		url: (imageUrl) => `https://trace.moe/?url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'pictriev',
		name: 'PicTriev',
		note: 'Face search.',
		url: (imageUrl) => `http://www.pictriev.com/?url=${encodeURIComponent(imageUrl)}`
	},
	{
		id: 'alamy',
		name: 'Alamy',
		note: 'Stock photos.',
		url: (imageUrl) => `https://www.alamy.com/search.html?qn=${encodeURIComponent(imageUrl)}`
	}
];

/** True when the string looks like an absolute http(s) URL. */
export function isHttpUrl(value: string): boolean {
	try {
		const u = new URL(value.trim());
		return u.protocol === 'http:' || u.protocol === 'https:';
	} catch {
		return false;
	}
}

export type EngineLink = { id: string; name: string; note?: string; href: string };

/** Build one link per engine for a validated image URL. */
export function buildReverseSearchLinks(imageUrl: string): EngineLink[] {
	const trimmed = imageUrl.trim();
	if (!isHttpUrl(trimmed)) return [];
	return REVERSE_SEARCH_ENGINES.map((engine) => ({
		id: engine.id,
		name: engine.name,
		note: engine.note,
		href: engine.url(trimmed)
	}));
}
