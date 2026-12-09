<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { formatMegabytes } from '$lib/video/bitrate';
	import { encodeVideo } from '$lib/video/encode';
	import { clampCrop } from '$lib/video/size';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let videoW = $state(0);
	let videoH = $state(0);
	let x = $state(0);
	let y = $state(0);
	let w = $state(1);
	let h = $state(1);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		result = undefined;
		error = '';
		const video = document.createElement('video');
		video.preload = 'metadata';
		video.src = url;
		video.addEventListener('loadedmetadata', () => {
			videoW = video.videoWidth;
			videoH = video.videoHeight;
			x = 0;
			y = 0;
			w = 1;
			h = 1;
		});
		return () => URL.revokeObjectURL(url);
	});

	async function crop() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const crop = clampCrop({ x, y, w, h });
			const { blob, extension } = await encodeVideo(
				file,
				{ bitrate: 2_500_000, crop, preferMp4: true },
				(fraction) => (progress = fraction)
			);
			const name = file.name.replace(/\.[^.]+$/, '') + '_cropped.' + extension;
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not crop that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Video Cropper - iHATEWebP</title>
	<meta name="description" content="Crop the frame of a video in your browser. Free and private." />
	<meta name="keywords" content="video crop,crop video,trim video edges" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video Cropper</h1>
	<p class:hidden={files?.length}>
		Crop the video frame using normalized coordinates (0–1). Re-encoding stays on your device.
	</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>
	{#if videoW}
		<p class="mt-1 text-sm text-muted-foreground">{videoW}&times;{videoH}</p>
	{/if}

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-3 text-left">
		<label>
			<span class="font-bold">X (0–1)</span>
			<Input type="number" min="0" max="1" step="0.01" bind:value={x} />
		</label>
		<label>
			<span class="font-bold">Y (0–1)</span>
			<Input type="number" min="0" max="1" step="0.01" bind:value={y} />
		</label>
		<label>
			<span class="font-bold">Width (0–1)</span>
			<Input type="number" min="0.01" max="1" step="0.01" bind:value={w} />
		</label>
		<label>
			<span class="font-bold">Height (0–1)</span>
			<Input type="number" min="0.01" max="1" step="0.01" bind:value={h} />
		</label>
	</div>
	<p class="mt-1 text-sm text-muted-foreground">
		Example: X=0.25 Y=0.25 W=0.5 H=0.5 keeps the center half.
	</p>

	<br />
	<Button disabled={working} onclick={crop}>{working ? 'Cropping...' : 'Crop Video'}</Button>
	{#if working}
		<p class="mt-2 text-sm">Keep this tab visible while it re-encodes in real time.</p>
		<Progress value={progress} max={1} />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	<h2 class="font-bold">Result</h2>
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={result.url} controls class="m-auto max-h-64"></video>
	<p>{formatMegabytes(result.size)}</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save Video
	</Button>
{/if}
