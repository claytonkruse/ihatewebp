// Re-encodes a video in the browser with a smaller frame size and bitrate. The browser
// plays the video, each frame is drawn to a canvas at the new size, and MediaRecorder
// records the canvas together with the original audio. This runs in real time, so a
// 10 minute video takes about 10 minutes to compress.

export type Preset = {
	label: string;
	height: number;
	bitrate: number; // bits per second
};

export function pickMimeType(): string | undefined {
	const candidates = [
		'video/webm;codecs=vp9,opus',
		'video/webm;codecs=vp8,opus',
		'video/webm',
		'video/mp4'
	];
	return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export function outputSize(sourceWidth: number, sourceHeight: number, height: number) {
	const scale = Math.min(1, height / sourceHeight);
	// Video encoders need even dimensions.
	return {
		width: Math.max(2, 2 * Math.round((sourceWidth * scale) / 2)),
		height: Math.max(2, 2 * Math.round((sourceHeight * scale) / 2))
	};
}

export function compressVideo(
	file: File,
	preset: Preset,
	onProgress: (fraction: number) => void
): Promise<{ blob: Blob; extension: string }> {
	return new Promise((resolve, reject) => {
		const mimeType = pickMimeType();
		if (!mimeType) return reject(new Error('This browser cannot record video.'));

		const url = URL.createObjectURL(file);
		const video = document.createElement('video');
		video.src = url;
		video.volume = 0; // keeps the playback silent while the audio is still captured
		video.playsInline = true;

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
			const { width, height } = outputSize(video.videoWidth, video.videoHeight, preset.height);
			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext('2d')!;

			const stream = canvas.captureStream(30);
			// Not every browser can capture audio from a video element (Safari cannot).
			const media = (
				video as HTMLVideoElement & { captureStream?: () => MediaStream }
			).captureStream?.();
			media?.getAudioTracks().forEach((track) => stream.addTrack(track));

			const recorder = new MediaRecorder(stream, {
				mimeType,
				videoBitsPerSecond: preset.bitrate,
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
			const draw = () => {
				if (video.ended) return;
				ctx.drawImage(video, 0, 0, width, height);
				if (video.duration) onProgress(video.currentTime / video.duration);
				frame = requestAnimationFrame(draw);
			};

			video.addEventListener('ended', () => {
				cancelAnimationFrame(frame);
				onProgress(1);
				recorder.stop();
			});

			try {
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
