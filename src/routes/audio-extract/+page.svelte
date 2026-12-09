<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { encodeWav } from '$lib/tools/wav';
	import { decodeAudioFile } from '../audio-trim/load';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let format: 'wav' | 'webm' = $state('wav');
	let working = $state(false);
	let error = $state('');
	let resultUrl = $state('');
	let resultName = $state('');

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		resultUrl = '';
		error = '';
		return () => URL.revokeObjectURL(url);
	});

	async function extractWav() {
		const file = files?.[0];
		if (!file) return;
		const buffer = await decodeAudioFile(file);
		const blob = encodeWav(buffer);
		resultUrl = URL.createObjectURL(blob);
		resultName = file.name.replace(/\.[^.]+$/, '') + '_audio.wav';
	}

	async function extractWebm() {
		const file = files?.[0];
		if (!file) return;
		const url = URL.createObjectURL(file);
		const video = document.createElement('video');
		video.src = url;
		video.muted = true;
		video.playsInline = true;
		await new Promise<void>((res, rej) => {
			video.addEventListener('loadedmetadata', () => res(), { once: true });
			video.addEventListener('error', () => rej(new Error('Could not read video.')), {
				once: true
			});
		});

		const media = (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
		if (!media) {
			URL.revokeObjectURL(url);
			throw new Error('This browser cannot captureStream from video; try WAV instead.');
		}
		const audioTracks = media.getAudioTracks();
		if (!audioTracks.length) {
			URL.revokeObjectURL(url);
			throw new Error('No audio track found.');
		}

		const stream = new MediaStream(audioTracks);
		const mimeType = ['audio/webm;codecs=opus', 'audio/webm'].find((t) =>
			MediaRecorder.isTypeSupported(t)
		);
		if (!mimeType) {
			URL.revokeObjectURL(url);
			throw new Error('This browser cannot record WebM audio.');
		}

		const recorder = new MediaRecorder(stream, { mimeType });
		const chunks: Blob[] = [];
		recorder.addEventListener('dataavailable', (e) => chunks.push(e.data));

		const done = new Promise<Blob>((resolve) => {
			recorder.addEventListener('stop', () => {
				stream.getTracks().forEach((t) => t.stop());
				URL.revokeObjectURL(url);
				resolve(new Blob(chunks, { type: mimeType.split(';')[0] }));
			});
		});

		recorder.start(200);
		await video.play();
		await new Promise<void>((res) => video.addEventListener('ended', () => res(), { once: true }));
		recorder.stop();
		const blob = await done;
		resultUrl = URL.createObjectURL(blob);
		resultName = file.name.replace(/\.[^.]+$/, '') + '_audio.webm';
	}

	async function extract() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		resultUrl = '';
		try {
			if (format === 'wav') await extractWav();
			else await extractWebm();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not extract audio.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Extract Audio - iHATEWebP</title>
	<meta
		name="description"
		content="Extract the audio track from a video file as WAV or WebM in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract Audio</h1>
	<p class:hidden={files?.length}>
		Pull audio from a video via Web Audio decode (WAV) or captureStream (WebM).
	</p>
</hgroup>

<br />
<FileSelector accept="video/*,audio/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-48"></video>

	<br />
	<h2 class="font-bold">Format</h2>
	<div class="flex justify-center gap-1">
		<Button variant={format === 'wav' ? 'default' : 'outline'} onclick={() => (format = 'wav')}>
			WAV
		</Button>
		<Button variant={format === 'webm' ? 'default' : 'outline'} onclick={() => (format = 'webm')}>
			WebM
		</Button>
	</div>

	<br />
	<Button disabled={working} onclick={extract}>
		{working ? 'Extracting...' : 'Extract Audio'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if resultUrl}
	<br />
	<audio src={resultUrl} controls class="m-auto"></audio>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(resultUrl, resultName)}
	>
		<Save /> Save Audio
	</Button>
{/if}
