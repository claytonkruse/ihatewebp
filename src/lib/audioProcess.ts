/** Pure audio helpers: sample-range math, gain/fade envelopes, and WAV encoding. */

export type TrimRange = {
	/** Inclusive start in seconds. */
	startSec: number;
	/** Exclusive end in seconds. */
	endSec: number;
};

/** Clamp a trim range into [0, duration] with start < end. */
export function clampTrim(range: TrimRange, durationSec: number): TrimRange {
	const duration = Math.max(0, durationSec);
	let start = Number.isFinite(range.startSec) ? range.startSec : 0;
	let end = Number.isFinite(range.endSec) ? range.endSec : duration;
	start = Math.min(Math.max(0, start), duration);
	end = Math.min(Math.max(0, end), duration);
	if (end <= start) {
		if (duration === 0) return { startSec: 0, endSec: 0 };
		if (start >= duration) return { startSec: Math.max(0, duration - 0.01), endSec: duration };
		end = Math.min(duration, start + 0.01);
	}
	return { startSec: start, endSec: end };
}

/** Convert seconds to a sample index at the given rate. */
export function secToSample(sec: number, sampleRate: number, frameCount: number): number {
	const idx = Math.round(sec * sampleRate);
	return Math.min(Math.max(0, idx), frameCount);
}

/**
 * Linear fade envelope multiplier for one sample index inside a buffer of `length` samples.
 * Fade-in covers the first `fadeInSamples`; fade-out covers the last `fadeOutSamples`.
 */
export function fadeGain(
	index: number,
	length: number,
	fadeInSamples: number,
	fadeOutSamples: number
): number {
	if (length <= 0) return 0;
	let gain = 1;
	const fadeIn = Math.max(0, Math.min(fadeInSamples, length));
	const fadeOut = Math.max(0, Math.min(fadeOutSamples, length));
	if (fadeIn > 0 && index < fadeIn) gain = index / fadeIn;
	if (fadeOut > 0 && index >= length - fadeOut) {
		const outGain = (length - 1 - index) / fadeOut;
		gain = Math.min(gain, Math.max(0, outGain));
	}
	return gain;
}

/** Apply volume and fades to interleaved Float32 channel data (mutates a copy). */
export function applyEnvelope(
	channelData: Float32Array[],
	volume: number,
	fadeInSamples: number,
	fadeOutSamples: number
): Float32Array[] {
	const length = channelData[0]?.length ?? 0;
	return channelData.map((channel) => {
		const out = new Float32Array(length);
		for (let i = 0; i < length; i++) {
			out[i] = channel[i] * volume * fadeGain(i, length, fadeInSamples, fadeOutSamples);
		}
		return out;
	});
}

/** Downsample peaks for a waveform display: [min,max] pairs per bucket. */
export function waveformPeaks(
	samples: Float32Array,
	bucketCount: number
): { min: number; max: number }[] {
	const count = Math.max(1, bucketCount);
	const peaks: { min: number; max: number }[] = [];
	if (!samples.length) {
		for (let i = 0; i < count; i++) peaks.push({ min: 0, max: 0 });
		return peaks;
	}
	const bucketSize = samples.length / count;
	for (let i = 0; i < count; i++) {
		const start = Math.floor(i * bucketSize);
		const end = Math.floor((i + 1) * bucketSize);
		let min = 1;
		let max = -1;
		for (let j = start; j < end; j++) {
			const v = samples[j] ?? 0;
			if (v < min) min = v;
			if (v > max) max = v;
		}
		if (start >= end) {
			const v = samples[Math.min(start, samples.length - 1)] ?? 0;
			min = v;
			max = v;
		}
		peaks.push({ min, max });
	}
	return peaks;
}

/** Encode mono or multi-channel PCM float samples as a 16-bit WAV ArrayBuffer. */
export function encodeWav(channelData: Float32Array[], sampleRate: number): ArrayBuffer {
	const numChannels = Math.max(1, channelData.length);
	const length = channelData[0]?.length ?? 0;
	const bytesPerSample = 2;
	const blockAlign = numChannels * bytesPerSample;
	const dataSize = length * blockAlign;
	const buffer = new ArrayBuffer(44 + dataSize);
	const view = new DataView(buffer);

	function writeString(offset: number, text: string) {
		for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
	}

	writeString(0, 'RIFF');
	view.setUint32(4, 36 + dataSize, true);
	writeString(8, 'WAVE');
	writeString(12, 'fmt ');
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true); // PCM
	view.setUint16(22, numChannels, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * blockAlign, true);
	view.setUint16(32, blockAlign, true);
	view.setUint16(34, 16, true);
	writeString(36, 'data');
	view.setUint32(40, dataSize, true);

	let offset = 44;
	for (let i = 0; i < length; i++) {
		for (let ch = 0; ch < numChannels; ch++) {
			const sample = Math.max(-1, Math.min(1, channelData[ch]?.[i] ?? 0));
			view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
			offset += 2;
		}
	}

	return buffer;
}

/** Slice channel buffers to [startSample, endSample). */
export function sliceChannels(
	channelData: Float32Array[],
	startSample: number,
	endSample: number
): Float32Array[] {
	return channelData.map((channel) => channel.slice(startSample, endSample));
}
