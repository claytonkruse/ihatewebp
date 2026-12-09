export type GifFrame = {
	/** Full-frame RGBA pixels (width * height * 4). */
	rgba: Uint8ClampedArray;
	width: number;
	height: number;
	/** Delay in milliseconds. */
	delay: number;
};

export type DecodedGif = {
	width: number;
	height: number;
	frames: GifFrame[];
};
