import { describe, expect, it } from 'vitest';
import { bitrateForTargetSize, megabytesToBytes } from './bitrate';

describe('bitrateForTargetSize', () => {
	it('computes video bitrate from size and duration', () => {
		const bytes = megabytesToBytes(10);
		const bps = bitrateForTargetSize(bytes, 40, 128_000);
		// 10 MB * 8 / 40s = 2_097_152 bps total; minus 128 kbps audio
		expect(bps).toBe(Math.floor((bytes * 8 - 128_000 * 40) / 40));
	});

	it('floors at 50 kbps when the target is tiny', () => {
		expect(bitrateForTargetSize(1000, 60)).toBe(50_000);
	});

	it('returns 0 for invalid inputs', () => {
		expect(bitrateForTargetSize(0, 10)).toBe(0);
		expect(bitrateForTargetSize(1000, 0)).toBe(0);
	});
});
