// Encode and transform AudioBuffers as 16-bit PCM WAV.

export function encodeWav(buffer: AudioBuffer): Blob {
	const numChannels = buffer.numberOfChannels;
	const sampleRate = buffer.sampleRate;
	const length = buffer.length;
	const bytesPerSample = 2;
	const blockAlign = numChannels * bytesPerSample;
	const dataSize = length * blockAlign;
	const array = new ArrayBuffer(44 + dataSize);
	const view = new DataView(array);

	writeString(view, 0, 'RIFF');
	view.setUint32(4, 36 + dataSize, true);
	writeString(view, 8, 'WAVE');
	writeString(view, 12, 'fmt ');
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, numChannels, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * blockAlign, true);
	view.setUint16(32, blockAlign, true);
	view.setUint16(34, 16, true);
	writeString(view, 36, 'data');
	view.setUint32(40, dataSize, true);

	const channels: Float32Array[] = [];
	for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));

	let offset = 44;
	for (let i = 0; i < length; i++) {
		for (let c = 0; c < numChannels; c++) {
			const sample = Math.max(-1, Math.min(1, channels[c][i]));
			view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
			offset += 2;
		}
	}

	return new Blob([array], { type: 'audio/wav' });
}

export function trimBuffer(
	ctx: BaseAudioContext,
	buffer: AudioBuffer,
	startSec: number,
	endSec: number
): AudioBuffer {
	const start = Math.max(0, Math.floor(startSec * buffer.sampleRate));
	const end = Math.min(buffer.length, Math.ceil(endSec * buffer.sampleRate));
	if (end <= start) throw new RangeError('End must be after start.');
	const length = end - start;
	const out = ctx.createBuffer(buffer.numberOfChannels, length, buffer.sampleRate);
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		out.copyToChannel(buffer.getChannelData(c).subarray(start, end), c);
	}
	return out;
}

export function applyGain(buffer: AudioBuffer, gain: number): void {
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		const data = buffer.getChannelData(c);
		for (let i = 0; i < data.length; i++) data[i] *= gain;
	}
}

export function applyFade(buffer: AudioBuffer, fadeInSec: number, fadeOutSec: number): void {
	const sr = buffer.sampleRate;
	const fadeInSamples = Math.max(0, Math.floor(fadeInSec * sr));
	const fadeOutSamples = Math.max(0, Math.floor(fadeOutSec * sr));
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		const data = buffer.getChannelData(c);
		const n = data.length;
		for (let i = 0; i < Math.min(fadeInSamples, n); i++) {
			data[i] *= fadeInSamples === 0 ? 1 : i / fadeInSamples;
		}
		for (let i = 0; i < Math.min(fadeOutSamples, n); i++) {
			const idx = n - 1 - i;
			data[idx] *= fadeOutSamples === 0 ? 1 : i / fadeOutSamples;
		}
	}
}

export function cloneBuffer(ctx: BaseAudioContext, buffer: AudioBuffer): AudioBuffer {
	const out = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		out.copyToChannel(buffer.getChannelData(c).slice(), c);
	}
	return out;
}

function writeString(view: DataView, offset: number, value: string) {
	for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
}
