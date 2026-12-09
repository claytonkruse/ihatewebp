// Shared helpers for video tools.

export type PlatformPreset = {
	id: string;
	label: string;
	maxMb: number;
};

// Approximate current upload caps. Members can override the target size.
export const PLATFORM_PRESETS: PlatformPreset[] = [
	{ id: 'discord', label: 'Discord', maxMb: 25 },
	{ id: 'telegram', label: 'Telegram', maxMb: 2000 },
	{ id: 'whatsapp', label: 'WhatsApp', maxMb: 16 },
	{ id: 'gmail', label: 'Gmail', maxMb: 25 },
	{ id: 'instagram', label: 'Instagram', maxMb: 100 },
	{ id: 'tiktok', label: 'TikTok', maxMb: 287 },
	{ id: 'youtube', label: 'YouTube', maxMb: 256000 },
	{ id: 'facebook', label: 'Facebook', maxMb: 10240 },
	{ id: 'x', label: 'X', maxMb: 512 },
	{ id: 'linkedin', label: 'LinkedIn', maxMb: 5120 },
	{ id: 'slack', label: 'Slack', maxMb: 1000 },
	{ id: 'reddit', label: 'Reddit', maxMb: 1000 }
];

// bitrate (bps) ≈ (targetBytes * 8) / durationSeconds, leaving ~10% for container/audio.
export function bitrateForTargetSize(targetMb: number, durationSeconds: number): number {
	if (durationSeconds <= 0) throw new RangeError('duration must be positive');
	const usableBits = targetMb * 1024 * 1024 * 8 * 0.9;
	return Math.max(50_000, Math.floor(usableBits / durationSeconds));
}

export function pickMimeType(preferMp4: boolean = false): string | undefined {
	const candidates = preferMp4
		? [
				'video/mp4',
				'video/webm;codecs=vp9,opus',
				'video/webm;codecs=vp8,opus',
				'video/webm'
			]
		: [
				'video/webm;codecs=vp9,opus',
				'video/webm;codecs=vp8,opus',
				'video/webm',
				'video/mp4'
			];
	return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export function evenDim(n: number): number {
	return Math.max(2, 2 * Math.round(n / 2));
}
