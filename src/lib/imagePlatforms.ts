// Approximate image upload ceilings used as compression targets. Platforms change these
// often, so the UI labels them as approximate.

export type ImagePlatform = {
	id: string;
	label: string;
	/** Soft upload ceiling in megabytes for a typical free account. */
	maxMB: number;
	note?: string;
};

export const IMAGE_PLATFORMS: ImagePlatform[] = [
	{ id: 'discord', label: 'Discord', maxMB: 10, note: 'Free tier; Nitro is higher' },
	{ id: 'telegram', label: 'Telegram', maxMB: 10, note: 'Photos sent as images' },
	{ id: 'whatsapp', label: 'WhatsApp', maxMB: 16 },
	{ id: 'gmail', label: 'Gmail', maxMB: 25, note: 'Total attachment size per email' },
	{ id: 'email', label: 'Email', maxMB: 10, note: 'A safe size for most providers' },
	{ id: 'instagram', label: 'Instagram', maxMB: 8 },
	{ id: 'x', label: 'X', maxMB: 5 },
	{ id: 'facebook', label: 'Facebook', maxMB: 15 },
	{ id: 'linkedin', label: 'LinkedIn', maxMB: 5 },
	{ id: 'reddit', label: 'Reddit', maxMB: 20 },
	{ id: 'bluesky', label: 'Bluesky', maxMB: 0.95, note: 'Images must stay under 1 MB' }
];
