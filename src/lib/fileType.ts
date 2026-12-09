/** Detect a file's real type from its first bytes (magic numbers), not its extension. */

export type DetectedFileType = {
	/** Short type id, e.g. "png", "jpeg", "zip". */
	id: string;
	/** Human label. */
	label: string;
	/** Broad category used by the home drop router. */
	category: 'image' | 'audio' | 'video' | 'archive' | 'document' | 'font' | 'other';
	mime: string;
};

type Signature = {
	offset: number;
	bytes: number[];
	/** Optional second signature that must also match. */
	and?: { offset: number; bytes: number[] };
	result: DetectedFileType;
};

const SIGNATURES: Signature[] = [
	{
		offset: 0,
		bytes: [0xff, 0xd8, 0xff],
		result: { id: 'jpeg', label: 'JPEG image', category: 'image', mime: 'image/jpeg' }
	},
	{
		offset: 0,
		bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
		result: { id: 'png', label: 'PNG image', category: 'image', mime: 'image/png' }
	},
	{
		offset: 0,
		bytes: [0x47, 0x49, 0x46, 0x38],
		result: { id: 'gif', label: 'GIF image', category: 'image', mime: 'image/gif' }
	},
	{
		offset: 0,
		bytes: [0x52, 0x49, 0x46, 0x46],
		and: { offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] },
		result: { id: 'webp', label: 'WebP image', category: 'image', mime: 'image/webp' }
	},
	{
		offset: 0,
		bytes: [0x52, 0x49, 0x46, 0x46],
		and: { offset: 8, bytes: [0x57, 0x41, 0x56, 0x45] },
		result: { id: 'wav', label: 'WAV audio', category: 'audio', mime: 'audio/wav' }
	},
	{
		offset: 0,
		bytes: [0x52, 0x49, 0x46, 0x46],
		and: { offset: 8, bytes: [0x41, 0x56, 0x49, 0x20] },
		result: { id: 'avi', label: 'AVI video', category: 'video', mime: 'video/x-msvideo' }
	},
	{
		offset: 4,
		bytes: [0x66, 0x74, 0x79, 0x70],
		result: { id: 'mp4', label: 'MP4 / ISO media', category: 'video', mime: 'video/mp4' }
	},
	{
		offset: 0,
		bytes: [0x1a, 0x45, 0xdf, 0xa3],
		result: {
			id: 'webm-mkv',
			label: 'WebM / Matroska video',
			category: 'video',
			mime: 'video/webm'
		}
	},
	{
		offset: 0,
		bytes: [0x42, 0x4d],
		result: { id: 'bmp', label: 'BMP image', category: 'image', mime: 'image/bmp' }
	},
	{
		offset: 0,
		bytes: [0x49, 0x49, 0x2a, 0x00],
		result: { id: 'tiff', label: 'TIFF image (LE)', category: 'image', mime: 'image/tiff' }
	},
	{
		offset: 0,
		bytes: [0x4d, 0x4d, 0x00, 0x2a],
		result: { id: 'tiff', label: 'TIFF image (BE)', category: 'image', mime: 'image/tiff' }
	},
	{
		offset: 0,
		bytes: [0x00, 0x00, 0x01, 0x00],
		result: { id: 'ico', label: 'ICO icon', category: 'image', mime: 'image/x-icon' }
	},
	{
		offset: 0,
		bytes: [0x25, 0x50, 0x44, 0x46],
		result: { id: 'pdf', label: 'PDF document', category: 'document', mime: 'application/pdf' }
	},
	{
		offset: 0,
		bytes: [0x50, 0x4b, 0x03, 0x04],
		result: { id: 'zip', label: 'ZIP archive', category: 'archive', mime: 'application/zip' }
	},
	{
		offset: 0,
		bytes: [0x50, 0x4b, 0x05, 0x06],
		result: {
			id: 'zip',
			label: 'ZIP archive (empty)',
			category: 'archive',
			mime: 'application/zip'
		}
	},
	{
		offset: 0,
		bytes: [0x1f, 0x8b],
		result: { id: 'gzip', label: 'GZIP archive', category: 'archive', mime: 'application/gzip' }
	},
	{
		offset: 0,
		bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c],
		result: {
			id: '7z',
			label: '7-Zip archive',
			category: 'archive',
			mime: 'application/x-7z-compressed'
		}
	},
	{
		offset: 0,
		bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07],
		result: { id: 'rar', label: 'RAR archive', category: 'archive', mime: 'application/vnd.rar' }
	},
	{
		offset: 0,
		bytes: [0x49, 0x44, 0x33],
		result: { id: 'mp3', label: 'MP3 audio (ID3)', category: 'audio', mime: 'audio/mpeg' }
	},
	{
		offset: 0,
		bytes: [0xff, 0xfb],
		result: { id: 'mp3', label: 'MP3 audio', category: 'audio', mime: 'audio/mpeg' }
	},
	{
		offset: 0,
		bytes: [0xff, 0xfa],
		result: { id: 'mp3', label: 'MP3 audio', category: 'audio', mime: 'audio/mpeg' }
	},
	{
		offset: 0,
		bytes: [0xff, 0xf3],
		result: { id: 'mp3', label: 'MP3 audio', category: 'audio', mime: 'audio/mpeg' }
	},
	{
		offset: 0,
		bytes: [0xff, 0xf2],
		result: { id: 'mp3', label: 'MP3 audio', category: 'audio', mime: 'audio/mpeg' }
	},
	{
		offset: 0,
		bytes: [0x4f, 0x67, 0x67, 0x53],
		result: { id: 'ogg', label: 'Ogg container', category: 'audio', mime: 'audio/ogg' }
	},
	{
		offset: 0,
		bytes: [0x66, 0x4c, 0x61, 0x43],
		result: { id: 'flac', label: 'FLAC audio', category: 'audio', mime: 'audio/flac' }
	},
	{
		offset: 0,
		bytes: [0x00, 0x01, 0x00, 0x00, 0x00],
		result: { id: 'ttf', label: 'TrueType font', category: 'font', mime: 'font/ttf' }
	},
	{
		offset: 0,
		bytes: [0x4f, 0x54, 0x54, 0x4f],
		result: { id: 'otf', label: 'OpenType font', category: 'font', mime: 'font/otf' }
	},
	{
		offset: 0,
		bytes: [0x77, 0x4f, 0x46, 0x46],
		result: { id: 'woff', label: 'WOFF font', category: 'font', mime: 'font/woff' }
	},
	{
		offset: 0,
		bytes: [0x77, 0x4f, 0x46, 0x32],
		result: { id: 'woff2', label: 'WOFF2 font', category: 'font', mime: 'font/woff2' }
	}
];

function matchesAt(bytes: Uint8Array, offset: number, expected: number[]): boolean {
	if (offset + expected.length > bytes.length) return false;
	for (let i = 0; i < expected.length; i++) {
		if (bytes[offset + i] !== expected[i]) return false;
	}
	return true;
}

/** Detect AVIF / HEIC from the ISO brand after ftyp. */
function detectIsoBrand(bytes: Uint8Array): DetectedFileType | undefined {
	if (!matchesAt(bytes, 4, [0x66, 0x74, 0x79, 0x70])) return undefined;
	const brand = String.fromCharCode(bytes[8] ?? 0, bytes[9] ?? 0, bytes[10] ?? 0, bytes[11] ?? 0);
	if (brand === 'avif' || brand === 'avis') {
		return { id: 'avif', label: 'AVIF image', category: 'image', mime: 'image/avif' };
	}
	if (brand.startsWith('heic') || brand.startsWith('mif1') || brand === 'heix') {
		return { id: 'heic', label: 'HEIC image', category: 'image', mime: 'image/heic' };
	}
	if (brand === 'M4A ' || brand === 'mp42' || brand === 'isom' || brand === 'iso2') {
		// Ambiguous: treat as video/mp4 unless clearly audio-only brand.
		if (brand === 'M4A ') {
			return { id: 'm4a', label: 'M4A audio', category: 'audio', mime: 'audio/mp4' };
		}
		return { id: 'mp4', label: 'MP4 / ISO media', category: 'video', mime: 'video/mp4' };
	}
	return { id: 'mp4', label: 'MP4 / ISO media', category: 'video', mime: 'video/mp4' };
}

/** Detect SVG / XML text based on a short ASCII prefix. */
function detectTextPrefix(bytes: Uint8Array): DetectedFileType | undefined {
	const head = new TextDecoder('utf-8', { fatal: false })
		.decode(bytes.subarray(0, Math.min(bytes.length, 256)))
		.replace(/^\uFEFF/, '')
		.trimStart()
		.toLowerCase();
	if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) {
		return { id: 'svg', label: 'SVG image', category: 'image', mime: 'image/svg+xml' };
	}
	return undefined;
}

/** Detect a file type from a byte prefix (first ~32 bytes is usually enough). */
export function detectFileType(bytes: Uint8Array): DetectedFileType | undefined {
	if (!bytes.length) return undefined;

	const iso = detectIsoBrand(bytes);
	if (iso && iso.id !== 'mp4') return iso;

	for (const sig of SIGNATURES) {
		if (!matchesAt(bytes, sig.offset, sig.bytes)) continue;
		if (sig.and && !matchesAt(bytes, sig.and.offset, sig.and.bytes)) continue;
		// Prefer the more specific ISO brand when ftyp matched as generic mp4.
		if (sig.result.id === 'mp4' && iso) return iso;
		return sig.result;
	}

	if (iso) return iso;
	return detectTextPrefix(bytes);
}

/** Read the start of a File and detect its type. */
export async function detectFileTypeFromFile(file: File): Promise<DetectedFileType | undefined> {
	const slice = file.slice(0, 64);
	const buf = new Uint8Array(await slice.arrayBuffer());
	return detectFileType(buf);
}
