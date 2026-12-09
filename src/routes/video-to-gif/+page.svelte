<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { sampleVideoFrames } from './frames';
	import { encodeGif } from './gif';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let intervalMs = $state(200);
	let maxFrames = $state(40);
	let maxWidth = $state(320);
	let working = $state(false);
	let error = $state('');
	let gifUrl = $state('');
	let frameCount = $state(0);

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		gifUrl = '';
		error = '';
		return () => URL.revokeObjectURL(url);
	});

	async function convert() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		gifUrl = '';
		try {
			const frames = await sampleVideoFrames(file, intervalMs, maxFrames, maxWidth);
			frameCount = frames.length;
			const delayCs = Math.max(2, Math.round(intervalMs / 10));

			const gif = encodeGif(
				frames.map((f) => ({
					width: f.imageData.width,
					height: f.imageData.height,
					data: f.imageData.data,
					delayCs
				})),
				64
			);
			gifUrl = URL.createObjectURL(new Blob([Uint8Array.from(gif)], { type: 'image/gif' }));

			const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
			await writer.add(
				'README.txt',
				new zip.TextReader(
					'GIF frame sequence exported from video-to-gif. Each PNG is one sampled frame.'
				)
			);
			for (let i = 0; i < frames.length; i++) {
				const blob = await new Promise<Blob>((res) =>
					frames[i].canvas.toBlob((b) => res(b!), 'image/png')
				);
				await writer.add(
					`frame_${String(i + 1).padStart(3, '0')}.png`,
					new zip.BlobReader(blob)
				);
			}
			const zipBlob = await writer.close();
			ImageUtils.save(URL.createObjectURL(zipBlob), 'gif_frame_sequence.zip');
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not convert that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Video to GIF - iHATEWebP</title>
	<meta
		name="description"
		content="Sample frames from a video and build an animated GIF in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video to GIF</h1>
	<p class:hidden={files?.length}>
		Sample frames from a video, encode a short animated GIF, and download a PNG frame sequence ZIP.
	</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>

	<br />
	<div class="mx-auto grid max-w-md grid-cols-3 gap-2 text-left">
		<label class="text-sm">Interval (ms) <Input type="number" min="50" bind:value={intervalMs} /></label>
		<label class="text-sm">Max frames <Input type="number" min="1" max="120" bind:value={maxFrames} /></label>
		<label class="text-sm">Max width <Input type="number" min="64" bind:value={maxWidth} /></label>
	</div>

	<br />
	<Button disabled={working} onclick={convert}>
		{working ? 'Converting...' : 'Make GIF'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if gifUrl}
	<br />
	<h2 class="font-bold">Result ({frameCount} frames)</h2>
	<img src={gifUrl} alt="Animated GIF preview" class="m-auto max-h-64" />
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(gifUrl, files![0].name.replace(/\.[^.]+$/, '') + '.gif')}
	>
		<Save /> Save GIF
	</Button>
	<p class="mt-2 text-sm text-muted-foreground">
		A ZIP of PNG frames (GIF frame sequence) also downloaded automatically.
	</p>
{/if}
