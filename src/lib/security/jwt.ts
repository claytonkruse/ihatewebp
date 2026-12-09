function base64UrlToBytes(input: string): Uint8Array {
	const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
	const binary = atob(padded);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return bytes;
}

function decodePart(part: string): unknown {
	const json = new TextDecoder().decode(base64UrlToBytes(part));
	return JSON.parse(json);
}

export type JwtInspection = {
	header: Record<string, unknown>;
	payload: Record<string, unknown>;
	signature: string;
	expiresAt: Date | null;
	issuedAt: Date | null;
	expired: boolean | null;
};

export function inspectJwt(token: string): JwtInspection {
	const trimmed = token.trim();
	const parts = trimmed.split('.');
	if (parts.length !== 3 || parts.some((p) => !p)) {
		throw new Error('JWT must have three Base64URL parts separated by dots.');
	}

	const header = decodePart(parts[0]);
	const payload = decodePart(parts[1]);
	if (!header || typeof header !== 'object' || Array.isArray(header)) {
		throw new Error('JWT header must be a JSON object.');
	}
	if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
		throw new Error('JWT payload must be a JSON object.');
	}

	const exp = typeof (payload as { exp?: unknown }).exp === 'number' ? (payload as { exp: number }).exp : null;
	const iat = typeof (payload as { iat?: unknown }).iat === 'number' ? (payload as { iat: number }).iat : null;
	const expiresAt = exp != null ? new Date(exp * 1000) : null;
	const issuedAt = iat != null ? new Date(iat * 1000) : null;
	const expired = expiresAt ? expiresAt.getTime() <= Date.now() : null;

	return {
		header: header as Record<string, unknown>,
		payload: payload as Record<string, unknown>,
		signature: parts[2],
		expiresAt,
		issuedAt,
		expired
	};
}
