import { describe, expect, it } from 'vitest';
import { peakSamples } from './draw';

class FakeBuffer {
	numberOfChannels = 1;
	length: number;
	sampleRate = 100;
	private data: Float32Array;

	constructor(values: number[]) {
		this.length = values.length;
		this.data = Float32Array.from(values);
	}

	getChannelData() {
		return this.data;
	}
}

describe('peakSamples', () => {
	it('buckets min/max peaks', () => {
		const buf = new FakeBuffer([0, 1, -1, 0.5]) as unknown as AudioBuffer;
		const peaks = peakSamples(buf, 2);
		expect(peaks).toHaveLength(2);
		expect(peaks[0].max).toBe(1);
		expect(peaks[0].min).toBe(0);
		expect(peaks[1].min).toBe(-1);
		expect(peaks[1].max).toBe(0.5);
	});
});
