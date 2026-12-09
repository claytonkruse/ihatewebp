export type OptimizeHints = {
	maxColors: number;
	scale: number;
	frameStep: number;
};

/** Pick encode settings that shrink a GIF while keeping it watchable. */
export function optimizeHints(
	width: number,
	height: number,
	frameCount: number,
	sourceBytes: number,
	aggressiveness: 'light' | 'medium' | 'heavy' = 'medium'
): OptimizeHints {
	const pixels = width * height;
	const base: OptimizeHints = {
		maxColors: 128,
		scale: 1,
		frameStep: 1
	};

	if (aggressiveness === 'light') {
		base.maxColors = pixels > 400_000 ? 128 : 192;
		base.scale = pixels > 800_000 ? 0.75 : 1;
		return base;
	}

	if (aggressiveness === 'heavy') {
		base.maxColors = 64;
		base.scale = pixels > 200_000 ? 0.5 : pixels > 80_000 ? 0.75 : 1;
		base.frameStep = frameCount > 60 ? 3 : frameCount > 30 ? 2 : 1;
		return base;
	}

	// medium
	base.maxColors = sourceBytes > 4 * 1024 * 1024 ? 64 : 128;
	base.scale = pixels > 500_000 ? 0.6 : pixels > 250_000 ? 0.75 : 1;
	base.frameStep = frameCount > 80 ? 2 : 1;
	return base;
}
