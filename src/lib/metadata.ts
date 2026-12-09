// Reads metadata straight from the bytes of JPEG and PNG files. No image decoding is
// involved, so the file is never re-encoded.

export type MetadataField = { label: string; value: string };

export type MetadataReport = {
	format: string;
	fields: MetadataField[];
	// True when the file records a GPS location.
	hasLocation: boolean;
};

type ExifResult = { fields: MetadataField[]; hasLocation: boolean };

type IfdEntry = { type: number; count: number; at: number };

// Byte size of one value for each TIFF field type.
const TIFF_TYPE_SIZES: Record<number, number> = {
	1: 1, // BYTE
	2: 1, // ASCII
	3: 2, // SHORT
	4: 4, // LONG
	5: 8, // RATIONAL
	7: 1, // UNDEFINED
	9: 4, // SLONG
	10: 8 // SRATIONAL
};

const EXIF_LABELS: Record<number, string> = {
	0x010e: 'Description',
	0x010f: 'Camera make',
	0x0110: 'Camera model',
	0x0112: 'Orientation',
	0x0131: 'Software',
	0x0132: 'Date modified',
	0x013b: 'Author',
	0x8298: 'Copyright',
	0x9003: 'Date taken',
	0x829a: 'Exposure time',
	0x829d: 'Aperture',
	0x8827: 'ISO'
};

const EXIF_POINTER_TAG = 0x8769;
const GPS_POINTER_TAG = 0x8825;

function readString(bytes: Uint8Array, start: number, length: number): string {
	return new TextDecoder('utf-8', { fatal: false })
		.decode(bytes.subarray(start, start + length))
		.replace(/\0+$/, '')
		.trim();
}

// Parses a TIFF block, such as the body of an APP1 Exif segment. `tiff` is the offset of
// the byte-order mark.
function parseExif(bytes: Uint8Array, tiff: number): ExifResult {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const little = view.getUint16(tiff) === 0x4949; // "II" means little-endian
	const u16 = (at: number) => view.getUint16(at, little);
	const u32 = (at: number) => view.getUint32(at, little);

	const readIfd = (offset: number): Map<number, IfdEntry> => {
		const entries = new Map<number, IfdEntry>();
		const count = u16(offset);
		for (let i = 0; i < count; i++) {
			const entry = offset + 2 + i * 12;
			const type = u16(entry + 2);
			const valueCount = u32(entry + 4);
			const size = (TIFF_TYPE_SIZES[type] ?? 0) * valueCount;
			// Values up to 4 bytes sit inside the entry. Larger ones are stored elsewhere.
			const at = size <= 4 ? entry + 8 : tiff + u32(entry + 8);
			entries.set(u16(entry), { type, count: valueCount, at });
		}
		return entries;
	};

	const readValue = (tag: number, entry: IfdEntry): string => {
		if (entry.type === 2) return readString(bytes, entry.at, entry.count);
		if (entry.type === 3) return String(u16(entry.at));
		if (entry.type === 5) {
			const num = u32(entry.at);
			const den = u32(entry.at + 4);
			if (!den) return '';
			if (tag === 0x829a) return num === 1 ? `1/${den} s` : `${(num / den).toFixed(3)} s`;
			if (tag === 0x829d) return `f/${(num / den).toFixed(1)}`;
			return String(num / den);
		}
		return '';
	};

	const fields: MetadataField[] = [];
	const addFields = (ifd: Map<number, IfdEntry>) => {
		for (const [tag, entry] of ifd) {
			const label = EXIF_LABELS[tag];
			const value = label ? readValue(tag, entry) : '';
			if (value && !fields.some((f) => f.label === label)) fields.push({ label, value });
		}
	};

	const ifd0 = readIfd(tiff + u32(tiff + 4));
	addFields(ifd0);

	const exifPointer = ifd0.get(EXIF_POINTER_TAG);
	if (exifPointer) addFields(readIfd(tiff + u32(exifPointer.at)));

	return { fields, hasLocation: ifd0.has(GPS_POINTER_TAG) };
}

function parseJpeg(bytes: Uint8Array): MetadataReport {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const fields: MetadataField[] = [];
	let hasLocation = false;
	let pos = 2;

	while (pos + 4 <= bytes.length && bytes[pos] === 0xff) {
		const marker = bytes[pos + 1];
		if (marker === 0xda) break; // start of scan: image data follows
		if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
			pos += 2;
			continue;
		}

		const length = view.getUint16(pos + 2);
		const dataStart = pos + 4;

		if (marker === 0xe1 && readString(bytes, dataStart, 4) === 'Exif') {
			const exif = parseExif(bytes, dataStart + 6);
			fields.push(...exif.fields);
			hasLocation ||= exif.hasLocation;
		} else if (marker === 0xe1) {
			fields.push({ label: 'XMP or other APP1 data', value: 'present' });
		} else if (marker === 0xfe) {
			fields.push({ label: 'Comment', value: readString(bytes, dataStart, length - 2) });
		}

		pos += 2 + length;
	}

	return { format: 'JPEG', fields, hasLocation };
}

function parsePng(bytes: Uint8Array): MetadataReport {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const fields: MetadataField[] = [];
	const otherChunks = new Set<string>();
	let hasLocation = false;
	let pos = 8;

	while (pos + 8 <= bytes.length) {
		const length = view.getUint32(pos);
		const type = readString(bytes, pos + 4, 4);
		const dataStart = pos + 8;
		const dataEnd = dataStart + length;

		if (type === 'tEXt') {
			const separator = bytes.indexOf(0, dataStart);
			const key = readString(bytes, dataStart, separator - dataStart);
			fields.push({ label: key, value: readString(bytes, separator + 1, dataEnd - separator - 1) });
		} else if (type === 'iTXt' || type === 'zTXt') {
			const separator = bytes.indexOf(0, dataStart);
			const key = readString(bytes, dataStart, separator - dataStart);
			fields.push({ label: key, value: type === 'zTXt' ? '(compressed text)' : '(text)' });
		} else if (type === 'eXIf') {
			const exif = parseExif(bytes, dataStart);
			fields.push(...exif.fields);
			hasLocation ||= exif.hasLocation;
		} else if (type === 'tIME' && length === 7) {
			const pad = (n: number) => String(n).padStart(2, '0');
			const year = view.getUint16(dataStart);
			const date = `${year}-${pad(bytes[dataStart + 2])}-${pad(bytes[dataStart + 3])}`;
			const time = [bytes[dataStart + 4], bytes[dataStart + 5], bytes[dataStart + 6]]
				.map(pad)
				.join(':');
			fields.push({ label: 'Last modified', value: `${date} ${time}` });
		} else if (type === 'IEND') {
			break;
		} else if (type[0] === type[0].toLowerCase() && type !== 'tRNS' && type !== 'pHYs') {
			// A lowercase first letter marks an optional chunk. Chunks that only affect
			// display, such as transparency, are left out of this list.
			otherChunks.add(type);
		}

		pos = dataEnd + 4; // skip the CRC
	}

	if (otherChunks.size) fields.push({ label: 'Other chunks', value: [...otherChunks].join(', ') });

	return { format: 'PNG', fields, hasLocation };
}

export function detectFormat(bytes: Uint8Array): string | undefined {
	if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'JPEG';
	if (readString(bytes, 1, 3) === 'PNG') return 'PNG';
	if (readString(bytes, 0, 4) === 'RIFF' && readString(bytes, 8, 4) === 'WEBP') return 'WebP';
	if (readString(bytes, 0, 3) === 'GIF') return 'GIF';
	return undefined;
}

export async function readMetadata(file: File): Promise<MetadataReport> {
	const bytes = new Uint8Array(await file.arrayBuffer());
	const format = detectFormat(bytes);

	try {
		if (format === 'JPEG') return parseJpeg(bytes);
		if (format === 'PNG') return parsePng(bytes);
	} catch {
		// A damaged file stops the parse. Whatever was read so far is still shown.
	}

	return { format: format ?? 'Unknown', fields: [], hasLocation: false };
}

const PNG_METADATA_CHUNKS = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME']);

function concatBytes(pieces: Uint8Array[]): Uint8Array<ArrayBuffer> {
	const out = new Uint8Array(new ArrayBuffer(pieces.reduce((sum, piece) => sum + piece.length, 0)));
	let offset = 0;
	for (const piece of pieces) {
		out.set(piece, offset);
		offset += piece.length;
	}
	return out;
}

// Drops the APP1-APP15 and comment segments. The JFIF header (APP0) and the ICC color
// profile (APP2) stay, because removing the profile would shift how colors display.
function stripJpeg(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
	const pieces: Uint8Array[] = [bytes.subarray(0, 2)];
	let pos = 2;

	while (pos + 4 <= bytes.length && bytes[pos] === 0xff) {
		const marker = bytes[pos + 1];
		if (marker === 0xda) break; // start of scan: the rest is image data

		if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
			pieces.push(bytes.subarray(pos, pos + 2));
			pos += 2;
			continue;
		}

		const length = (bytes[pos + 2] << 8) | bytes[pos + 3];
		const segment = bytes.subarray(pos, pos + 2 + length);
		const isIccProfile = marker === 0xe2 && readString(bytes, pos + 4, 11) === 'ICC_PROFILE';
		const isMetadata = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;

		if (!isMetadata || isIccProfile) pieces.push(segment);
		pos += 2 + length;
	}

	pieces.push(bytes.subarray(pos));
	return concatBytes(pieces);
}

// Drops the text and time chunks. Pixel data and the other chunks are copied unchanged.
function stripPng(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const pieces: Uint8Array[] = [bytes.subarray(0, 8)];
	let pos = 8;

	while (pos + 12 <= bytes.length) {
		const end = pos + 12 + view.getUint32(pos);
		const type = readString(bytes, pos + 4, 4);
		if (!PNG_METADATA_CHUNKS.has(type)) pieces.push(bytes.subarray(pos, end));
		pos = end;
		if (type === 'IEND') break;
	}

	pieces.push(bytes.subarray(pos));
	return concatBytes(pieces);
}

// Returns a copy of a JPEG or PNG with its metadata removed. Other formats are rejected.
export function stripMetadata(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
	const format = detectFormat(bytes);
	if (format === 'JPEG') return stripJpeg(bytes);
	if (format === 'PNG') return stripPng(bytes);
	throw new Error('Only JPEG and PNG files can be cleaned.');
}
