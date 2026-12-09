export type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-512';

function toHex(buffer: ArrayBuffer): string {
	return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashText(text: string, algorithm: HashAlgorithm): Promise<string> {
	const data = new TextEncoder().encode(text);
	const digest = await crypto.subtle.digest(algorithm, data);
	return toHex(digest);
}

export async function hmacText(
	text: string,
	secret: string,
	algorithm: HashAlgorithm
): Promise<string> {
	const key = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(secret),
		{ name: 'HMAC', hash: algorithm },
		false,
		['sign']
	);
	const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
	return toHex(signature);
}
