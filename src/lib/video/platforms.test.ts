import { describe, expect, it } from 'vitest';
import { PLATFORM_PRESETS, platformById } from './platforms';

describe('PLATFORM_PRESETS', () => {
	it('includes every roadmap platform', () => {
		const ids = PLATFORM_PRESETS.map((p) => p.id);
		for (const id of [
			'discord',
			'telegram',
			'whatsapp',
			'gmail',
			'instagram',
			'tiktok',
			'youtube',
			'facebook',
			'x',
			'linkedin',
			'slack',
			'reddit'
		]) {
			expect(ids).toContain(id);
		}
	});

	it('looks up presets by id', () => {
		expect(platformById('discord')?.maxMB).toBe(25);
		expect(platformById('missing')).toBeUndefined();
	});
});
