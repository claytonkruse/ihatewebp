// Minimal uncompressed little-endian TIFF (RGBA).

function writeU16(view: DataView, offset: number, value: number) {
	view.setUint16(offset, value, true);
}
function writeU32(view: DataView, offset: number, value: number) {
	view.setUint32(offset, value, true);
}

export function encodeTiff(imageData: ImageData): ArrayBuffer {
	const { width, height, data } = imageData;
	const ifdEntries = 10;
	const ifdSize = 2 + ifdEntries * 12 + 4;
	const headerSize = 8;
	const extras = 16; // bits per sample values
	const stripOffset = headerSize + ifdSize + extras;
	const stripBytes = width * height * 4;
	const buffer = new ArrayBuffer(stripOffset + stripBytes);
	const view = new DataView(buffer);
	const bytes = new Uint8Array(buffer);

	bytes[0] = 0x49;
	bytes[1] = 0x49;
	writeU16(view, 2, 42);
	writeU32(view, 4, headerSize);

	const ifd = headerSize;
	writeU16(view, ifd, ifdEntries);

	const writeEntry = (index: number, tag: number, type: number, count: number, value: number) => {
		const o = ifd + 2 + index * 12;
		writeU16(view, o, tag);
		writeU16(view, o + 2, type);
		writeU32(view, o + 4, count);
		writeU32(view, o + 8, value);
	};

	const bpsOffset = headerSize + ifdSize;
	writeU16(view, bpsOffset, 8);
	writeU16(view, bpsOffset + 2, 8);
	writeU16(view, bpsOffset + 4, 8);
	writeU16(view, bpsOffset + 6, 8);

	writeEntry(0, 256, 3, 1, width);
	writeEntry(1, 257, 3, 1, height);
	writeEntry(2, 258, 3, 4, bpsOffset);
	writeEntry(3, 259, 3, 1, 1);
	writeEntry(4, 262, 3, 1, 2);
	writeEntry(5, 273, 4, 1, stripOffset);
	writeEntry(6, 277, 3, 1, 4);
	writeEntry(7, 278, 3, 1, height);
	writeEntry(8, 279, 4, 1, stripBytes);
	writeEntry(9, 338, 3, 1, 2);

	writeU32(view, ifd + 2 + ifdEntries * 12, 0);

	bytes.set(data, stripOffset);
	return buffer;
}
