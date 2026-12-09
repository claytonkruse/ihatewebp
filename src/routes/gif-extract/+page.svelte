<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { bitmapToPngBlob, canDecodeGifFrames, extractGifFrames } from './decode';

	let files: FileList | undefined = $state();
	let preview = $state('');
	let working = $state(false);
	let error = $state('');
	let frameUrls: string[] = $state([]);
	let supported = canDecodeGifFrames();

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			preview = '';
			return;
		}
		const url = URL.createObjectURL(file);
		preview = url;
		frameUrls = [];
		error = '';
		return () => URL.revokeObjectURL(url);
	});

	async function extract() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		for (const u of frameUrls) URL.revokeObjectURL(u);
		frameUrls = [];
		try {
			const frames = await extractGifFrames(file);
			const urls: string[] = [];
			const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
			for (const frame of frames) {
				const blob = await bitmapToPngBlob(frame.bitmap);
				frame.bitmap.close();
				const name = `frame_${String(frame.index + 1).padStart(3, '0')}.png`;
				await writer.add(name, new zip.BlobReader(blob));
				urls.push(URL.createObjectURL(blob));
			}
			const zipBlob = await writer.close();
			ImageUtils.save(URL.createObjectURL(zipBlob), 'gif_frames.zip');
			frameUrls = urls;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not extract GIF frames.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Extract GIF Frames - iHATEWebP</title>
	<meta name="description" content="Pull every frame out of an animated GIF as PNG files." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract GIF Frames</h1>
	<p class:hidden={files?.length}>Decode an animated GIF and save each frame as a PNG in a ZIP.</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif" bind:files />

{#if !supported}
	<p class="mt-2 text-destructive">
		This browser cannot decode animated GIF frames. Try Chrome or Edge (ImageDecoder required).
	</p>
{/if}

{#if preview}
	<br />
	<img src={preview} alt="GIF preview" class="m-auto max-h-64" />
	<br />
	<Button disabled={working || !supported} onclick={extract}>
		{working ? 'Extracting...' : 'Extract Frames'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if frameUrls.length}
	<br />
	<h2 class="font-bold">{frameUrls.length} frames</h2>
	<div class="flex flex-wrap justify-center gap-2">
		{#each frameUrls as url, i (i)}
			<img src={url} alt="Frame {i + 1}" class="max-h-24 border" />
		{/each}
	</div>
	<p class="mt-2 text-sm text-muted-foreground">ZIP download started automatically.</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(frameUrls[0], 'frame_001.png')}
	>
		<Save /> Save First Frame
	</Button>
{/if}
