<script lang="ts">
	import { untrack } from 'svelte';
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { decodeGifFile } from '$lib/gif/decode';
	import { frameToPngBlob } from '$lib/gif/frames-to-png';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let previews: string[] = $state([]);
	let frameCount = $state(0);

	$effect(() => {
		const file = files?.[0];
		frameCount = 0;
		error = '';
		untrack(() => {
			previews.forEach((u) => URL.revokeObjectURL(u));
			previews = [];
		});
		if (!file) {
			sourceURL = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		return () => URL.revokeObjectURL(url);
	});

	async function extract() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		progress = 0;
		previews.forEach((u) => URL.revokeObjectURL(u));
		previews = [];
		try {
			const gif = await decodeGifFile(file);
			frameCount = gif.frames.length;
			const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
			const previewUrls: string[] = [];
			for (let i = 0; i < gif.frames.length; i++) {
				const blob = await frameToPngBlob(gif.frames[i]);
				const name = `frame_${String(i + 1).padStart(4, '0')}.png`;
				await writer.add(name, new zip.BlobReader(blob));
				if (i < 8) previewUrls.push(URL.createObjectURL(blob));
				progress = (i + 1) / gif.frames.length;
			}
			previews = previewUrls;
			const archive = await writer.close();
			ImageUtils.save(
				URL.createObjectURL(archive),
				file.name.replace(/\.[^.]+$/, '') + '_frames.zip'
			);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not extract frames from that GIF.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>GIF Frame Extractor - iHATEWebP</title>
	<meta
		name="description"
		content="Save every frame of a GIF as a PNG. Free, private, and no uploads."
	/>
	<meta name="keywords" content="gif frames,extract gif frames,gif to png,split gif" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">GIF Frame Extractor</h1>
	<p class:hidden={files?.length}>
		Save every frame of a GIF as a PNG inside a ZIP archive. Nothing is uploaded.
	</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif" bind:files />

{#if sourceURL}
	<br />
	<img src={sourceURL} alt="GIF preview" class="checkerboard m-auto max-h-64" />
	<br />
	<Button class="gap-1" disabled={working} onclick={extract}>
		<Save />
		{working ? 'Extracting...' : 'Extract Frames as ZIP'}
	</Button>

	{#if working}
		<Progress class="mt-2" value={progress} max={1} />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if previews.length}
	<br />
	<h2 class="font-bold">Preview ({frameCount} frames)</h2>
	<div class="mx-auto flex max-w-2xl flex-wrap justify-center gap-2">
		{#each previews as src, i (src)}
			<img {src} alt="Frame {i + 1}" class="checkerboard max-h-24 border" />
		{/each}
	</div>
{/if}
