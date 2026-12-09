function bytesToHex(bytes: Uint8Array): string {
	return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

function bytesToBase64Url(bytes: Uint8Array): string {
	return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export type SecretKeyFormats = {
	hex: string;
	base64: string;
	base64url: string;
};

/** Generates a cryptographically random 256-bit key in hex, Base64, and Base64URL. */
export function generateSecretKey(byteLength = 32): SecretKeyFormats {
	if (!Number.isInteger(byteLength) || byteLength < 1) {
		throw new RangeError('byteLength must be a positive integer.');
	}
	const bytes = new Uint8Array(byteLength);
	crypto.getRandomValues(bytes);
	return {
		hex: bytesToHex(bytes),
		base64: bytesToBase64(bytes),
		base64url: bytesToBase64Url(bytes)
	};
}
