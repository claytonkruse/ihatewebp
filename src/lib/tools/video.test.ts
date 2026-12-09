import { describe, expect, it } from 'vitest';
import { bitrateForTargetSize, evenDim, PLATFORM_PRESETS } from './video';

describe('bitrateForTargetSize', () => {
	it('computes bitrate with 10% container headroom', () => {
		const bps = bitrateForTargetSize(10, 10);
		const expected = Math.floor((10 * 1024 * 1024 * 8 * 0.9) / 10);
		expect(bps).toBe(expected);
	});

	it('floors at 50 kbps', () => {
		expect(bitrateForTargetSize(0.001, 3600)).toBe(50_000);
	});

	it('rejects non-positive duration', () => {
		expect(() => bitrateForTargetSize(1, 0)).toThrow(RangeError);
	});
});

describe('evenDim', () => {
	it('rounds to even dimensions of at least 2', () => {
		expect(evenDim(1)).toBe(2);
		expect(evenDim(3)).toBe(4);
		expect(evenDim(100)).toBe(100);
	});
});

describe('PLATFORM_PRESETS', () => {
	it('includes Discord at 25 MB', () => {
		expect(PLATFORM_PRESETS.find((p) => p.id === 'discord')?.maxMb).toBe(25);
	});
});
