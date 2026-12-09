/** Prefer MP4 when the browser can record it; several platforms reject WebM. */
export function pickRecorderMime(preferMp4 = true): string | undefined {
	const mp4 = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4'];
	const webm = [
		'video/webm;codecs=vp9,opus',
		'video/webm;codecs=vp8,opus',
		'video/webm'
	];
	const candidates = preferMp4 ? [...mp4, ...webm] : [...webm, ...mp4];
	return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export function extensionForMime(mimeType: string): 'mp4' | 'webm' {
	return mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';
}

export function canRecordMp4(): boolean {
	return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4'].some((type) =>
		MediaRecorder.isTypeSupported(type)
	);
}
