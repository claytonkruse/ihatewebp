import { nanoid, customAlphabet } from 'nanoid';
import { v4 as uuidv4, v7 as uuidv7 } from 'uuid';

export type UuidVersion = 'v4' | 'v7';

export function generateUuid(version: UuidVersion = 'v4'): string {
	return version === 'v7' ? uuidv7() : uuidv4();
}

export function generateUuids(count: number, version: UuidVersion = 'v4'): string[] {
	const n = Math.min(Math.max(Math.trunc(count) || 1, 1), 100);
	return Array.from({ length: n }, () => generateUuid(version));
}

export function generateNanoId(size = 21): string {
	const n = Math.min(Math.max(Math.trunc(size) || 21, 1), 128);
	return nanoid(n);
}

export function generateNanoIds(count: number, size = 21, alphabet?: string): string[] {
	const n = Math.min(Math.max(Math.trunc(count) || 1, 1), 100);
	const length = Math.min(Math.max(Math.trunc(size) || 21, 1), 128);
	if (alphabet && alphabet.length > 0) {
		const make = customAlphabet(alphabet, length);
		return Array.from({ length: n }, () => make());
	}
	return Array.from({ length: n }, () => nanoid(length));
}
