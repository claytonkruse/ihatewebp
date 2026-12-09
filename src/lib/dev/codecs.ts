const HTML_ESCAPE: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;'
};

export function encodeBase64(text: string): string {
	const bytes = new TextEncoder().encode(text);
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

export function decodeBase64(text: string): string {
	const trimmed = text.trim();
	const binary = atob(trimmed);
	const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
	return new TextDecoder().decode(bytes);
}

export function encodeUrl(text: string): string {
	return encodeURIComponent(text);
}

export function decodeUrl(text: string): string {
	return decodeURIComponent(text.trim());
}

export function encodeHtmlEntities(text: string): string {
	return text.replace(/[&<>"']/g, (ch) => HTML_ESCAPE[ch] ?? ch);
}

export function decodeHtmlEntities(text: string): string {
	return text
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#0?39;/g, "'")
		.replace(/&amp;/g, '&');
}
