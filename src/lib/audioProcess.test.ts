import { describe, expect, it } from 'vitest';
import {
	applyEnvelope,
	clampTrim,
	encodeWav,
	fadeGain,
	secToSample,
	sliceChannels,
	waveformPeaks
} from './audioProcess';

describe('clampTrim', () => {
	it('keeps a valid range', () => {
		expect(clampTrim({ startSec: 1, endSec: 3 }, 5)).toEqual({ startSec: 1, endSec: 3 });
	});

	it('clamps out of bounds and fixes inverted ranges', () => {
		expect(clampTrim({ startSec: -2, endSec: 99 }, 4)).toEqual({ startSec: 0, endSec: 4 });
		const fixed = clampTrim({ startSec: 3, endSec: 1 }, 5);
		expect(fixed.endSec).toBeGreaterThan(fixed.startSec);
	});
});

describe('secToSample', () => {
	it('maps seconds into frame indexes', () => {
		expect(secToSample(0.5, 100, 1000)).toBe(50);
		expect(secToSample(99, 10, 100)).toBe(100);
	});
});

describe('fadeGain', () => {
	it('fades in from 0 and out to 0', () => {
		expect(fadeGain(0, 100, 10, 10)).toBe(0);
		expect(fadeGain(5, 100, 10, 10)).toBeCloseTo(0.5);
		expect(fadeGain(50, 100, 10, 10)).toBe(1);
		expect(fadeGain(99, 100, 10, 10)).toBeCloseTo(0);
	});
});

describe('applyEnvelope', () => {
	it('scales samples by volume and fades', () => {
		const channel = new Float32Array([1, 1, 1, 1]);
		const [out] = applyEnvelope([channel], 0.5, 2, 0);
		expect(out[0]).toBeCloseTo(0);
		expect(out[1]).toBeCloseTo(0.25);
		expect(out[2]).toBeCloseTo(0.5);
		expect(out[3]).toBeCloseTo(0.5);
	});
});

describe('waveformPeaks', () => {
	it('returns the requested bucket count', () => {
		const samples = new Float32Array([0, 1, -1, 0.5, -0.5, 0]);
		const peaks = waveformPeaks(samples, 3);
		expect(peaks).toHaveLength(3);
		expect(peaks[0].max).toBeGreaterThanOrEqual(peaks[0].min);
	});
});

describe('encodeWav + sliceChannels', () => {
	it('writes a valid RIFF/WAVE header', () => {
		const sliced = sliceChannels([new Float32Array([0, 0.5, -0.5, 0])], 1, 3);
		expect(sliced[0]).toHaveLength(2);
		const buf = encodeWav(sliced, 44100);
		const view = new DataView(buf);
		const tag = (offset: number) =>
			String.fromCharCode(
				view.getUint8(offset),
				view.getUint8(offset + 1),
				view.getUint8(offset + 2),
				view.getUint8(offset + 3)
			);
		expect(tag(0)).toBe('RIFF');
		expect(tag(8)).toBe('WAVE');
		expect(view.getUint16(22, true)).toBe(1);
		expect(view.getUint32(24, true)).toBe(44100);
	});
});
