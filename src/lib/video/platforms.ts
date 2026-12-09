// Free-tier upload size ceilings used as compression targets. Checked March 2026;
// platforms change these often, so the UI labels them as approximate.

export type PlatformPreset = {
	id: string;
	label: string;
	/** Soft upload ceiling in megabytes for a typical free account. */
	maxMB: number;
	note?: string;
};

export const PLATFORM_PRESETS: PlatformPreset[] = [
	{ id: 'discord', label: 'Discord', maxMB: 25, note: 'Free tier; Nitro is higher' },
	{ id: 'telegram', label: 'Telegram', maxMB: 2000 },
	{ id: 'whatsapp', label: 'WhatsApp', maxMB: 16, note: 'Chat media often hits ~16 MB' },
	{ id: 'gmail', label: 'Gmail', maxMB: 25 },
	{ id: 'instagram', label: 'Instagram', maxMB: 100, note: 'Feed / share-friendly size' },
	{ id: 'tiktok', label: 'TikTok', maxMB: 287 },
	{ id: 'youtube', label: 'YouTube', maxMB: 256_000 },
	{ id: 'facebook', label: 'Facebook', maxMB: 1024 },
	{ id: 'x', label: 'X', maxMB: 512 },
	{ id: 'linkedin', label: 'LinkedIn', maxMB: 200 },
	{ id: 'slack', label: 'Slack', maxMB: 1024 },
	{ id: 'reddit', label: 'Reddit', maxMB: 1024 }
];

export function platformById(id: string): PlatformPreset | undefined {
	return PLATFORM_PRESETS.find((p) => p.id === id);
}
