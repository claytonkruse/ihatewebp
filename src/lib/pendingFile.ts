/** In-memory handoff of a dropped file from the home page to a tool route. */

let pending: File | undefined;

export function stashFile(file: File) {
	pending = file;
}

export function consumeStashedFile(): File | undefined {
	const file = pending;
	pending = undefined;
	return file;
}

export function peekStashedFile(): File | undefined {
	return pending;
}

/** Build a FileList containing one file (for binding into file inputs). */
export function fileListFromFile(file: File): FileList {
	const transfer = new DataTransfer();
	transfer.items.add(file);
	return transfer.files;
}
