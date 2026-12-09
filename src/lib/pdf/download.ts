import { celebrate } from '$lib/celebrate';

/** Trigger a browser download for a Blob or Uint8Array. */
export function downloadBytes(bytes: Uint8Array, filename: string, mime = 'application/pdf') {
	const copy = new Uint8Array(bytes.byteLength);
	copy.set(bytes);
	const blob = new Blob([copy], { type: mime });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
	celebrate();
}

export function downloadBlob(blob: Blob, filename: string) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
	celebrate();
}

export async function fileToBytes(file: File): Promise<Uint8Array> {
	return new Uint8Array(await file.arrayBuffer());
}

export function stem(name: string): string {
	const base = name.split(/[/\\]/).pop() ?? name;
	const dot = base.lastIndexOf('.');
	return dot > 0 ? base.slice(0, dot) : base;
}
