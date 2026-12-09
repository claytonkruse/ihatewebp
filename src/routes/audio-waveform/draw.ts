// Draw a simple peak waveform from an AudioBuffer onto a canvas.

export function drawWaveform(
	canvas: HTMLCanvasElement,
	buffer: AudioBuffer,
	options: { color?: string; background?: string } = {}
): void {
	const width = canvas.width;
	const height = canvas.height;
	const ctx = canvas.getContext('2d')!;
	ctx.fillStyle = options.background ?? '#111827';
	ctx.fillRect(0, 0, width, height);

	const channel = buffer.getChannelData(0);
	const samplesPerBucket = Math.max(1, Math.floor(channel.length / width));
	const mid = height / 2;
	ctx.strokeStyle = options.color ?? '#34d399';
	ctx.beginPath();
	ctx.moveTo(0, mid);

	for (let x = 0; x < width; x++) {
		const start = x * samplesPerBucket;
		let min = 1;
		let max = -1;
		for (let i = 0; i < samplesPerBucket && start + i < channel.length; i++) {
			const v = channel[start + i];
			if (v < min) min = v;
			if (v > max) max = v;
		}
		ctx.moveTo(x, mid + min * mid);
		ctx.lineTo(x, mid + max * mid);
	}
	ctx.stroke();
}

export function peakSamples(buffer: AudioBuffer, buckets: number): { min: number; max: number }[] {
	const channel = buffer.getChannelData(0);
	const samplesPerBucket = Math.max(1, Math.floor(channel.length / buckets));
	const out: { min: number; max: number }[] = [];
	for (let b = 0; b < buckets; b++) {
		const start = b * samplesPerBucket;
		let min = 1;
		let max = -1;
		for (let i = 0; i < samplesPerBucket && start + i < channel.length; i++) {
			const v = channel[start + i];
			if (v < min) min = v;
			if (v > max) max = v;
		}
		out.push({ min, max });
	}
	return out;
}
