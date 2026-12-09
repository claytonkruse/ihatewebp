// Thin re-exports so the existing route keeps a stable import path.
export { encodeVideo as compressVideo } from '$lib/video/encode';
export { outputSize } from '$lib/video/size';
export { pickRecorderMime as pickMimeType } from '$lib/video/mime';

export type Preset = {
	label: string;
	height: number;
	bitrate: number;
};
