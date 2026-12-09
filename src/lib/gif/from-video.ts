import type { GifFrame } from './types';
import { encodeGif, type EncodeGifOptions } from './encode';

export type VideoToGifOptions = EncodeGifOptions & {
	/** Frames per second to sample from the video. */
	fps?: number;
	/** Max output height; width follows. */
	maxHeight?: number;
	start?: number;
	end?: number;
};

function even(n: number) {
	return Math.max(1, Math.round(n));
}

/** Sample frames from a video file and encode them as a GIF. */
export async function videoToGif(
	file: File,
	options: VideoToGifOptions = {},
	onProgress?: (fraction: number) => void
): Promise<Blob> {
	const url = URL.createObjectURL(file);
	const video = document.createElement('video');
	video.src = url;
	video.muted = true;
	video.playsInline = true;
	video.preload = 'auto';

	try {
		await new Promise<void>((resolve, reject) => {
			video.addEventListener('loadedmetadata', () => resolve(), { once: true });
			video.addEventListener('error', () => reject(new Error('Could not read that video.')), {
				once: true
			});
		});

		const start = Math.max(0, options.start ?? 0);
		const end =
			options.end != null && options.end > start
				? Math.min(options.end, video.duration)
				: video.duration;
		const fps = Math.min(15, Math.max(1, options.fps ?? 10));
		const interval = 1 / fps;
		const maxHeight = options.maxHeight ?? 360;

		const scale = Math.min(1, maxHeight / video.videoHeight);
		const width = even(video.videoWidth * scale);
		const height = even(video.videoHeight * scale);
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d')!;

		const frames: GifFrame[] = [];
		const delay = Math.round(1000 / fps);
		let t = start;
		const span = Math.max(interval, end - start);

		while (t < end - 0.001) {
			video.currentTime = t;
			await new Promise<void>((resolve, reject) => {
				const onSeeked = () => {
					video.removeEventListener('seeked', onSeeked);
					resolve();
				};
				video.addEventListener('seeked', onSeeked);
				video.addEventListener(
					'error',
					() => {
						video.removeEventListener('seeked', onSeeked);
						reject(new Error('Could not seek in that video.'));
					},
					{ once: true }
				);
			});
			ctx.drawImage(video, 0, 0, width, height);
			const image = ctx.getImageData(0, 0, width, height);
			frames.push({
				rgba: new Uint8ClampedArray(image.data),
				width,
				height,
				delay
			});
			onProgress?.((t - start) / span);
			t += interval;
		}

		onProgress?.(1);
		return encodeGif(frames, {
			maxColors: options.maxColors ?? 128,
			scale: options.scale ?? 1,
			frameStep: options.frameStep ?? 1
		});
	} finally {
		URL.revokeObjectURL(url);
		video.removeAttribute('src');
		video.load();
	}
}
