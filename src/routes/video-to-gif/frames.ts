// Sample video frames onto a canvas at a fixed interval.

export type SampledFrame = {
	canvas: HTMLCanvasElement;
	imageData: ImageData;
	time: number;
};

export async function sampleVideoFrames(
	file: File,
	intervalMs: number,
	maxFrames = 60,
	maxWidth = 320
): Promise<SampledFrame[]> {
	const url = URL.createObjectURL(file);
	try {
		const video = document.createElement('video');
		video.src = url;
		video.muted = true;
		video.playsInline = true;
		video.preload = 'auto';
		await waitEvent(video, 'loadedmetadata');

		const scale = Math.min(1, maxWidth / video.videoWidth);
		const width = Math.max(1, Math.round(video.videoWidth * scale));
		const height = Math.max(1, Math.round(video.videoHeight * scale));
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

		const duration = Number.isFinite(video.duration) ? video.duration : 0;
		const intervalSec = Math.max(0.05, intervalMs / 1000);
		const frames: SampledFrame[] = [];

		for (let t = 0; t < duration && frames.length < maxFrames; t += intervalSec) {
			video.currentTime = Math.min(t, Math.max(0, duration - 0.001));
			await waitEvent(video, 'seeked');
			ctx.drawImage(video, 0, 0, width, height);
			const imageData = ctx.getImageData(0, 0, width, height);
			const frameCanvas = document.createElement('canvas');
			frameCanvas.width = width;
			frameCanvas.height = height;
			frameCanvas.getContext('2d')!.putImageData(imageData, 0, 0);
			frames.push({ canvas: frameCanvas, imageData, time: t });
		}

		if (!frames.length) {
			video.currentTime = 0;
			await waitEvent(video, 'seeked');
			ctx.drawImage(video, 0, 0, width, height);
			const imageData = ctx.getImageData(0, 0, width, height);
			const frameCanvas = document.createElement('canvas');
			frameCanvas.width = width;
			frameCanvas.height = height;
			frameCanvas.getContext('2d')!.putImageData(imageData, 0, 0);
			frames.push({ canvas: frameCanvas, imageData, time: 0 });
		}

		return frames;
	} finally {
		URL.revokeObjectURL(url);
	}
}

function waitEvent(target: EventTarget, type: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const onOk = () => {
			cleanup();
			resolve();
		};
		const onErr = () => {
			cleanup();
			reject(new Error(`Video event failed: ${type}`));
		};
		const cleanup = () => {
			target.removeEventListener(type, onOk);
			target.removeEventListener('error', onErr);
		};
		target.addEventListener(type, onOk, { once: true });
		target.addEventListener('error', onErr, { once: true });
	});
}
