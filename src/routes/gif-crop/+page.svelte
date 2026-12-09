<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { cropGifFrames } from '$lib/gif/crop';
	import { decodeGifFile } from '$lib/gif/decode';
	import { encodeGif } from '$lib/gif/encode';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let width = $state(0);
	let height = $state(0);
	let cropX = $state(0);
	let cropY = $state(0);
	let cropW = $state(0);
	let cropH = $state(0);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			width = height = cropW = cropH = 0;
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		result = undefined;
		error = '';
		(async () => {
			try {
				const gif = await decodeGifFile(file);
				width = gif.width;
				height = gif.height;
				cropX = 0;
				cropY = 0;
				cropW = gif.width;
				cropH = gif.height;
			} catch (err) {
				error = err instanceof Error ? err.message : 'Could not read that GIF.';
			}
		})();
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
			const gif = await decodeGifFile(file);
			progress = 0.4;
			const frames = cropGifFrames(gif.frames, {
				x: cropX,
				y: cropY,
				width: cropW,
				height: cropH
			});
			progress = 0.7;
			const blob = encodeGif(frames);
			progress = 1;
			const name = file.name.replace(/\.[^.]+$/, '') + '_cropped.gif';
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not crop that GIF.';
		} finally {
			working = false;
		}
	}

	function formatSize(bytes: number): string {
		if (bytes < 1024 * 1024) return Math.ceil(bytes / 1024) + ' KB';
		return (bytes / 1024 / 1024).toFixed(1) + ' MB';
	}
</script>

<svelte:head>
	<title>GIF Cropper - iHATEWebP</title>
	<meta name="description" content="Crop an animated GIF in your browser. Free and private." />
	<meta name="keywords" content="gif crop,crop gif,trim gif edges" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">GIF Cropper</h1>
	<p class:hidden={files?.length}>Crop every frame of a GIF to the same rectangle. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif" bind:files />

{#if sourceURL && width}
	<br />
	<img src={sourceURL} alt="GIF preview" class="checkerboard m-auto max-h-64" />
	<p class="mt-1 text-sm text-muted-foreground">{width}&times;{height}</p>

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-3 text-left">
		<label>
			<span class="font-bold">X</span>
			<Input type="number" min="0" max={width - 1} bind:value={cropX} />
		</label>
		<label>
			<span class="font-bold">Y</span>
			<Input type="number" min="0" max={height - 1} bind:value={cropY} />
		</label>
		<label>
			<span class="font-bold">Width</span>
			<Input type="number" min="1" max={width} bind:value={cropW} />
		</label>
		<label>
			<span class="font-bold">Height</span>
			<Input type="number" min="1" max={height} bind:value={cropH} />
		</label>
	</div>

	<br />
	<Button disabled={working} onclick={crop}>{working ? 'Cropping...' : 'Crop GIF'}</Button>
	{#if working}
		<Progress class="mt-2" value={progress} max={1} />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	<h2 class="font-bold">Result</h2>
	<img src={result.url} alt="Cropped GIF" class="checkerboard m-auto max-h-64" />
	<p>{formatSize(result.size)}</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save GIF
	</Button>
{/if}
