// Re-encodes a video in the browser with a smaller frame size and bitrate. The browser
// plays the video, each frame is drawn to a canvas at the new size, and MediaRecorder
// records the canvas together with the original audio. This runs in real time, so a
// 10 minute video takes about 10 minutes to compress.

import { evenDim, pickMimeType } from '$lib/tools/video';

export type Preset = {
	label: string;
	height: number;
	bitrate: number; // bits per second
};

export type EncodeOptions = {
	height?: number;
	bitrate?: number;
	preferMp4?: boolean;
	start?: number;
	end?: number;
	crop?: { x: number; y: number; width: number; height: number };
	fps?: number;
};

export function outputSize(sourceWidth: number, sourceHeight: number, height: number) {
	const scale = Math.min(1, height / sourceHeight);
	return {
		width: evenDim(sourceWidth * scale),
		height: evenDim(sourceHeight * scale)
	};
}

export function compressVideo(
	file: File,
	preset: Preset,
	onProgress: (fraction: number) => void,
	options: { preferMp4?: boolean; bitrate?: number } = {}
): Promise<{ blob: Blob; extension: string }> {
	return encodeVideo(
		file,
		{
			height: preset.height,
			bitrate: options.bitrate ?? preset.bitrate,
			preferMp4: options.preferMp4
		},
		onProgress
	);
}

export function encodeVideo(
	file: File,
	options: EncodeOptions,
	onProgress: (fraction: number) => void = () => {}
): Promise<{ blob: Blob; extension: string }> {
	return new Promise((resolve, reject) => {
		const mimeType = pickMimeType(Boolean(options.preferMp4));
		if (!mimeType) return reject(new Error('This browser cannot record video.'));

		const url = URL.createObjectURL(file);
		const video = document.createElement('video');
		video.src = url;
		video.volume = 0;
		video.playsInline = true;
		video.preload = 'auto';

		const cleanup = () => {
			URL.revokeObjectURL(url);
			video.pause();
			video.removeAttribute('src');
			video.load();
		};

		video.addEventListener('error', () => {
			cleanup();
			reject(new Error('This browser cannot read that video.'));
		});

		video.addEventListener('loadedmetadata', async () => {
			const start = Math.max(0, options.start ?? 0);
			const duration = video.duration || Number.POSITIVE_INFINITY;
			const end = Math.min(duration, options.end ?? duration);
			if (!(end > start)) {
				cleanup();
				return reject(new Error('End time must be after start time.'));
			}

			const crop = options.crop;
			const srcW = crop?.width ?? video.videoWidth;
			const srcH = crop?.height ?? video.videoHeight;
			const srcX = crop?.x ?? 0;
			const srcY = crop?.y ?? 0;

			let width: number;
			let height: number;
			if (options.height) {
				const sized = outputSize(srcW, srcH, options.height);
				width = sized.width;
				height = sized.height;
			} else {
				width = evenDim(srcW);
				height = evenDim(srcH);
			}

			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext('2d')!;

			const fps = options.fps ?? 30;
			const stream = canvas.captureStream(fps);
			const media = (
				video as HTMLVideoElement & { captureStream?: () => MediaStream }
			).captureStream?.();
			media?.getAudioTracks().forEach((track) => stream.addTrack(track));

			const bitrate = options.bitrate ?? 2_500_000;
			const recorder = new MediaRecorder(stream, {
				mimeType,
				videoBitsPerSecond: bitrate,
				audioBitsPerSecond: 128_000
			});
			const chunks: Blob[] = [];
			recorder.addEventListener('dataavailable', (e) => chunks.push(e.data));
			recorder.addEventListener('stop', () => {
				stream.getTracks().forEach((track) => track.stop());
				cleanup();
				resolve({
					blob: new Blob(chunks, { type: mimeType.split(';')[0] }),
					extension: mimeType.startsWith('video/mp4') ? 'mp4' : 'webm'
				});
			});

			let frame = 0;
			const span = end - start;
			const draw = () => {
				if (video.ended || video.currentTime >= end) return;
				ctx.drawImage(video, srcX, srcY, srcW, srcH, 0, 0, width, height);
				if (span > 0) onProgress(Math.min(1, (video.currentTime - start) / span));
				frame = requestAnimationFrame(draw);
			};

			const finish = () => {
				cancelAnimationFrame(frame);
				onProgress(1);
				if (recorder.state !== 'inactive') recorder.stop();
			};

			video.addEventListener('ended', finish);
			video.addEventListener('timeupdate', () => {
				if (video.currentTime >= end) {
					video.pause();
					finish();
				}
			});

			try {
				video.currentTime = start;
				await new Promise<void>((res, rej) => {
					const onSeeked = () => {
						video.removeEventListener('seeked', onSeeked);
						res();
					};
					video.addEventListener('seeked', onSeeked);
					video.addEventListener(
						'error',
						() => {
							video.removeEventListener('seeked', onSeeked);
							rej(new Error('Could not seek in that video.'));
						},
						{ once: true }
					);
				});
				recorder.start(1000);
				await video.play();
				draw();
			} catch (err) {
				if (recorder.state !== 'inactive') recorder.stop();
				cleanup();
				reject(err);
			}
		});
	});
}
