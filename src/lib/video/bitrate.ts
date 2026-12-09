// Bitrate helpers for targeting a finished file size from a video's duration.

const AUDIO_BITS_PER_SECOND = 128_000;

/** Bits per second of video needed to land near `targetBytes` for `durationSeconds`. */
export function bitrateForTargetSize(
	targetBytes: number,
	durationSeconds: number,
	audioBitsPerSecond = AUDIO_BITS_PER_SECOND
): number {
	if (!(targetBytes > 0) || !(durationSeconds > 0)) return 0;
	const totalBits = targetBytes * 8;
	const audioBits = audioBitsPerSecond * durationSeconds;
	const videoBits = Math.max(0, totalBits - audioBits);
	return Math.max(50_000, Math.floor(videoBits / durationSeconds));
}

export function megabytesToBytes(mb: number): number {
	return Math.max(0, mb) * 1024 * 1024;
}

export function formatMegabytes(bytes: number): string {
	return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}
