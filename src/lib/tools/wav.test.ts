import { describe, expect, it } from 'vitest';
import { applyFade, applyGain, encodeWav } from './wav';

class FakeBuffer {
	numberOfChannels: number;
	length: number;
	sampleRate: number;
	private channels: Float32Array[];

	constructor(channels: number, length: number, sampleRate: number) {
		this.numberOfChannels = channels;
		this.length = length;
		this.sampleRate = sampleRate;
		this.channels = Array.from({ length: channels }, () => new Float32Array(length).fill(0.5));
	}

	getChannelData(c: number) {
		return this.channels[c];
	}

	copyToChannel(source: Float32Array, channel: number) {
		this.channels[channel].set(source);
	}
}

describe('encodeWav', () => {
	it('writes a RIFF/WAVE header', () => {
		const buf = new FakeBuffer(1, 4, 44100) as unknown as AudioBuffer;
		const blob = encodeWav(buf);
		expect(blob.type).toBe('audio/wav');
		expect(blob.size).toBe(44 + 4 * 2);
	});
});

describe('applyGain', () => {
	it('scales samples', () => {
		const buf = new FakeBuffer(1, 2, 44100) as unknown as AudioBuffer;
		applyGain(buf, 2);
		expect(buf.getChannelData(0)[0]).toBeCloseTo(1);
	});
});

describe('applyFade', () => {
	it('silences the first and last sample for long fades', () => {
		const buf = new FakeBuffer(1, 10, 10) as unknown as AudioBuffer;
		applyFade(buf, 1, 1);
		expect(buf.getChannelData(0)[0]).toBe(0);
		expect(buf.getChannelData(0)[9]).toBe(0);
	});
});
