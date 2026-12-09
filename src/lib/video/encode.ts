// Re-encodes a video in the browser by playing it, drawing frames to a canvas, and
// recording with MediaRecorder. Runs in real time, so keep the tab visible.

import { extensionForMime, pickRecorderMime } from './mime';
import { cropSourceRect, outputSize, type CropRect } from './size';

export type EncodeOptions = {
	/** Bits per second for the video track. */
	bitrate: number;
	/** Optional max output height; width follows aspect ratio. */
	maxHeight?: number;
	/** Start time in seconds (trim). */
	start?: number;
	/** End time in seconds (trim). Defaults to the full duration. */
	end?: number;
	/** Normalized crop of the source frame. */
	crop?: CropRect;
	/** Prefer MP4 when the browser can record it. */
	preferMp4?: boolean;
	audioBitsPerSecond?: number;
};

export type EncodeResult = { blob: Blob; extension: 'mp4' | 'webm'; };

export function encodeVideo(
	file: File,
	options: EncodeOptions,
	onProgress: (fraction: number) => void
): Promise<EncodeResult> {
	return new Promise((resolve, reject) => {
		const mimeType = pickRecorderMime(options.preferMp4 !== false);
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
			const end =
				options.end != null && options.end > start
					? Math.min(options.end, video.duration)
					: video.duration;
			const span = Math.max(0.05, end - start);

			const source = options.crop
				? cropSourceRect(video.videoWidth, video.videoHeight, options.crop)
				: {
						sx: 0,
						sy: 0,
						sw: video.videoWidth,
						sh: video.videoHeight
					};

			const { width, height } = outputSize(source.sw, source.sh, options.maxHeight);
			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext('2d')!;

			const stream = canvas.captureStream(30);
			const media = (
				video as HTMLVideoElement & { captureStream?: () => MediaStream }
			).captureStream?.();
			media?.getAudioTracks().forEach((track) => stream.addTrack(track));

			const recorder = new MediaRecorder(stream, {
				mimeType,
				videoBitsPerSecond: options.bitrate,
				audioBitsPerSecond: options.audioBitsPerSecond ?? 128_000
			});
			const chunks: Blob[] = [];
			recorder.addEventListener('dataavailable', (e) => chunks.push(e.data));
			recorder.addEventListener('stop', () => {
				stream.getTracks().forEach((track) => track.stop());
				cleanup();
				resolve({
					blob: new Blob(chunks, { type: mimeType.split(';')[0] }),
					extension: extensionForMime(mimeType)
				});
			});

			let frame = 0;
			let finished = false;
			const finish = () => {
				if (finished) return;
				finished = true;
				cancelAnimationFrame(frame);
				onProgress(1);
				if (recorder.state !== 'inactive') recorder.stop();
			};

			const draw = () => {
				if (finished) return;
				if (video.currentTime >= end || video.ended) {
					finish();
					return;
				}
				ctx.drawImage(
					video,
					source.sx,
					source.sy,
					source.sw,
					source.sh,
					0,
					0,
					width,
					height
				);
				onProgress(Math.min(1, Math.max(0, (video.currentTime - start) / span)));
				frame = requestAnimationFrame(draw);
			};

			video.addEventListener('ended', finish);
			video.addEventListener('timeupdate', () => {
				if (video.currentTime >= end) finish();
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
