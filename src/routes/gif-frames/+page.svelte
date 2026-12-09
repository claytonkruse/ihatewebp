<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import { untrack } from 'svelte';
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { decodeGifFile } from '$lib/gif/decode';
	import { frameToPngBlob } from '$lib/gif/frames-to-png';
	import { ImageUtils } from '$lib/imageUtils';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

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

	const faqItems = [
		{
			q: 'Are frames uploaded to a server?',
			a: 'No. Decoding and ZIP packaging happen on your device.'
		},
		{
			q: 'What do I get back?',
			a: 'One PNG per frame, packaged in a ZIP when there is more than one frame.'
		},
		{
			q: 'Does timing matter?',
			a: 'Frame images are exported as stills; animation delays are not re-encoded into the ZIP.'
		}
	];
</script>

<svelte:head>
	<title>Extract GIF Frames - iHATEWebP</title>
	<meta
		name="description"
		content="Split a GIF into PNG frames and download them as a ZIP. Free, private, and processed in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract GIF Frames</h1>
	<p class:hidden={files?.length}>
		Save every frame of an animated GIF as a PNG inside a ZIP archive.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif" bind:files />

{#if sourceURL}
	<br />
	<img src={sourceURL} alt="GIF preview" class="checkerboard m-auto max-h-64" />
	<br />
	<SaveButton
		label="Extract Frames as ZIP"
		busy={working}
		busyLabel="Extracting..."
		onsave={extract}
	/>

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

<ToolFaq items={faqItems} />
