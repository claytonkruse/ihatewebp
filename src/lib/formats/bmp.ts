// Uncompressed 24-bit BMP encoder. Browsers cannot encode BMP via canvas.

function writeU16(view: DataView, offset: number, value: number) {
	view.setUint16(offset, value, true);
}

function writeU32(view: DataView, offset: number, value: number) {
	view.setUint32(offset, value, true);
}

export function encodeBmp(imageData: ImageData): ArrayBuffer {
	const { width, height, data } = imageData;
	const rowSize = Math.ceil((width * 3) / 4) * 4;
	const pixelBytes = rowSize * height;
	const fileSize = 54 + pixelBytes;
	const buffer = new ArrayBuffer(fileSize);
	const view = new DataView(buffer);
	const bytes = new Uint8Array(buffer);

	bytes[0] = 0x42;
	bytes[1] = 0x4d;
	writeU32(view, 2, fileSize);
	writeU32(view, 10, 54);
	writeU32(view, 14, 40);
	writeU32(view, 18, width);
	writeU32(view, 22, height);
	writeU16(view, 26, 1);
	writeU16(view, 28, 24);
	writeU32(view, 34, pixelBytes);

	let offset = 54;
	for (let y = height - 1; y >= 0; y--) {
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			bytes[offset++] = data[i + 2];
			bytes[offset++] = data[i + 1];
			bytes[offset++] = data[i];
		}
		offset += rowSize - width * 3;
	}
	return buffer;
}
