// Minimal GIF89a encoder for short RGBA frame sequences (few colors).

export type GifFrame = {
	width: number;
	height: number;
	data: Uint8ClampedArray; // RGBA
	delayCs: number; // centiseconds
};

export function encodeGif(frames: GifFrame[], maxColors = 64): Uint8Array {
	if (!frames.length) throw new RangeError('Need at least one frame.');
	const width = frames[0].width;
	const height = frames[0].height;
	for (const f of frames) {
		if (f.width !== width || f.height !== height) {
			throw new RangeError('All frames must share the same size.');
		}
	}

	const colors = Math.max(2, Math.min(256, maxColors));
	const colorTableSize = nextPow2(colors);
	const packedSize = Math.log2(colorTableSize) - 1;

	const parts: number[] = [];
	pushBytes(parts, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]); // GIF89a
	pushU16(parts, width);
	pushU16(parts, height);
	parts.push(0x80 | (packedSize & 7));
	parts.push(0);
	parts.push(0);

	const palette = buildPalette(frames, colorTableSize);
	for (let i = 0; i < colorTableSize; i++) {
		const c = palette[i] ?? [0, 0, 0];
		parts.push(c[0], c[1], c[2]);
	}

	pushBytes(parts, [0x21, 0xff, 0x0b]);
	pushBytes(parts, [...'NETSCAPE2.0'].map((ch) => ch.charCodeAt(0)));
	parts.push(0x03, 0x01, 0x00, 0x00, 0x00);

	for (const frame of frames) {
		const indexed = indexFrame(frame, palette);
		parts.push(0x21, 0xf9, 0x04, 0x00);
		pushU16(parts, Math.max(2, frame.delayCs | 0));
		parts.push(0x00, 0x00);
		parts.push(0x2c);
		pushU16(parts, 0);
		pushU16(parts, 0);
		pushU16(parts, width);
		pushU16(parts, height);
		parts.push(0x00);
		const minCodeSize = Math.max(2, Math.ceil(Math.log2(colorTableSize)));
		parts.push(minCodeSize);
		const compressed = lzwEncode(indexed, minCodeSize);
		for (let i = 0; i < compressed.length; i += 255) {
			const chunk = compressed.subarray(i, i + 255);
			parts.push(chunk.length);
			for (let j = 0; j < chunk.length; j++) parts.push(chunk[j]);
		}
		parts.push(0x00);
	}

	parts.push(0x3b);
	return Uint8Array.from(parts);
}

function buildPalette(frames: GifFrame[], size: number): [number, number, number][] {
	const counts = new Map<number, number>();
	for (const frame of frames) {
		const d = frame.data;
		for (let i = 0; i < d.length; i += 4) {
			if (d[i + 3] < 16) continue;
			const key = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
			counts.set(key, (counts.get(key) ?? 0) + 1);
		}
	}
	const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, size);
	const palette: [number, number, number][] = sorted.map(([key]) => [
		((key >> 10) & 31) * 8,
		((key >> 5) & 31) * 8,
		(key & 31) * 8
	]);
	while (palette.length < size) palette.push([0, 0, 0]);
	return palette;
}

function indexFrame(frame: GifFrame, palette: [number, number, number][]): Uint8Array {
	const out = new Uint8Array(frame.width * frame.height);
	const d = frame.data;
	for (let p = 0, i = 0; i < d.length; i += 4, p++) {
		const r = d[i];
		const g = d[i + 1];
		const b = d[i + 2];
		let best = 0;
		let bestDist = Infinity;
		for (let c = 0; c < palette.length; c++) {
			const dr = r - palette[c][0];
			const dg = g - palette[c][1];
			const db = b - palette[c][2];
			const dist = dr * dr + dg * dg + db * db;
			if (dist < bestDist) {
				bestDist = dist;
				best = c;
			}
		}
		out[p] = best;
	}
	return out;
}

function lzwEncode(indexStream: Uint8Array, minCodeSize: number): Uint8Array {
	const clearCode = 1 << minCodeSize;
	const endCode = clearCode + 1;
	let codeSize = minCodeSize + 1;
	let nextCode = endCode + 1;
	const maxCode = 4095;

	const out: number[] = [];
	let cur = 0;
	let curBits = 0;

	const writeCode = (code: number) => {
		cur |= code << curBits;
		curBits += codeSize;
		while (curBits >= 8) {
			out.push(cur & 0xff);
			cur >>= 8;
			curBits -= 8;
		}
	};

	let table = new Map<string, number>();
	const reset = () => {
		table = new Map();
		codeSize = minCodeSize + 1;
		nextCode = endCode + 1;
	};

	writeCode(clearCode);
	reset();

	let w = String(indexStream[0]);
	for (let i = 1; i < indexStream.length; i++) {
		const k = String(indexStream[i]);
		const wk = w + ',' + k;
		if (table.has(wk)) {
			w = wk;
			continue;
		}
		const code = w.includes(',') ? table.get(w)! : Number(w);
		writeCode(code);
		if (nextCode <= maxCode) {
			table.set(wk, nextCode++);
			if (nextCode === 1 << codeSize && codeSize < 12) codeSize++;
		} else {
			writeCode(clearCode);
			reset();
		}
		w = k;
	}
	writeCode(w.includes(',') ? table.get(w)! : Number(w));
	writeCode(endCode);
	if (curBits > 0) out.push(cur & 0xff);
	return Uint8Array.from(out);
}

function nextPow2(n: number): number {
	let p = 2;
	while (p < n) p <<= 1;
	return Math.min(256, p);
}

function pushBytes(parts: number[], bytes: number[]) {
	for (const b of bytes) parts.push(b);
}

function pushU16(parts: number[], value: number) {
	parts.push(value & 0xff, (value >> 8) & 0xff);
}
