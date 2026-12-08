// Packs PNG images into a Windows .ico file. Browsers and Windows read PNG data inside
// an ICO, so each image is stored unchanged under its own directory entry.
export function buildIco(images: { size: number; png: Uint8Array }[]): Uint8Array {
	const headerSize = 6 + 16 * images.length;
	const total = headerSize + images.reduce((sum, image) => sum + image.png.length, 0);
	const out = new Uint8Array(total);
	const view = new DataView(out.buffer);

	view.setUint16(0, 0, true); // reserved
	view.setUint16(2, 1, true); // type: 1 means icon
	view.setUint16(4, images.length, true);

	let offset = headerSize;
	images.forEach((image, i) => {
		const entry = 6 + i * 16;
		const dimension = image.size >= 256 ? 0 : image.size; // 0 means 256
		out[entry] = dimension; // width
		out[entry + 1] = dimension; // height
		out[entry + 2] = 0; // palette colors (none)
		out[entry + 3] = 0; // reserved
		view.setUint16(entry + 4, 1, true); // color planes
		view.setUint16(entry + 6, 32, true); // bits per pixel
		view.setUint32(entry + 8, image.png.length, true);
		view.setUint32(entry + 12, offset, true);

		out.set(image.png, offset);
		offset += image.png.length;
	});

	return out;
}

export function dataURLToBytes(dataURL: string): Uint8Array {
	const base64 = dataURL.split(',')[1];
	return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

// Matches the icons listed in static/site.webmanifest.
export function buildManifest(): string {
	return JSON.stringify(
		{
			icons: [
				{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
				{ src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
			]
		},
		null,
		'\t'
	);
}
