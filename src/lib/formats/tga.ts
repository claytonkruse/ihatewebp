// Uncompressed 32-bit TGA encoder (RGBA).

export function encodeTga(imageData: ImageData): ArrayBuffer {
	const { width, height, data } = imageData;
	const header = 18;
	const buffer = new ArrayBuffer(header + width * height * 4);
	const view = new DataView(buffer);
	const bytes = new Uint8Array(buffer);

	bytes[2] = 2; // uncompressed true-color
	view.setUint16(12, width, true);
	view.setUint16(14, height, true);
	bytes[16] = 32; // bits per pixel
	bytes[17] = 0x28; // top-left origin + 8-bit alpha

	let offset = header;
	for (let i = 0; i < data.length; i += 4) {
		bytes[offset++] = data[i + 2];
		bytes[offset++] = data[i + 1];
		bytes[offset++] = data[i];
		bytes[offset++] = data[i + 3];
	}
	return buffer;
}
