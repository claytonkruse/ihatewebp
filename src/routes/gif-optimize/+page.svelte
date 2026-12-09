<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { canDecodeGifFrames, extractGifFrames } from '../gif-extract/decode';
	import { encodeGif } from '../video-to-gif/gif';

	let files: FileList | undefined = $state();
	let preview = $state('');
	let maxWidth = $state(240);
	let maxColors = $state(32);
	let working = $state(false);
	let error = $state('');
	let outUrl = $state('');
	let note = $state('');
	let supported = canDecodeGifFrames();

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			preview = '';
			return;
		}
		const url = URL.createObjectURL(file);
		preview = url;
		outUrl = '';
		error = '';
		note = '';
		return () => URL.revokeObjectURL(url);
	});

	async function optimize() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		outUrl = '';
		note = '';
		try {
			if (supported) {
				const frames = await extractGifFrames(file);
				const scaleFrames: {
					width: number;
					height: number;
					data: Uint8ClampedArray;
					delayCs: number;
				}[] = [];
				const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));

				for (const frame of frames) {
					const scale = Math.min(1, maxWidth / frame.bitmap.width);
					const w = Math.max(1, Math.round(frame.bitmap.width * scale));
					const h = Math.max(1, Math.round(frame.bitmap.height * scale));
					const canvas = document.createElement('canvas');
					canvas.width = w;
					canvas.height = h;
					const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
					ctx.drawImage(frame.bitmap, 0, 0, w, h);
					frame.bitmap.close();
					const imageData = ctx.getImageData(0, 0, w, h);
					scaleFrames.push({
						width: w,
						height: h,
						data: imageData.data,
						delayCs: 10
					});
					const png = await new Promise<Blob>((res) =>
						canvas.toBlob((b) => res(b!), 'image/png')
					);
					await writer.add(
						`frame_${String(frame.index + 1).padStart(3, '0')}.png`,
						new zip.BlobReader(png)
					);
				}

				const gif = encodeGif(scaleFrames, maxColors);
				outUrl = URL.createObjectURL(new Blob([Uint8Array.from(gif)], { type: 'image/gif' }));
				const zipBlob = await writer.close();
				ImageUtils.save(URL.createObjectURL(zipBlob), 'optimized_gif_frames.zip');
				note = `Downscaled to ≤${maxWidth}px wide with ${maxColors} colors. Frame ZIP also downloaded.`;
			} else {
				const img = await ImageUtils.loadFile(file);
				const scale = Math.min(1, maxWidth / img.width);
				const w = Math.max(1, Math.round(img.width * scale));
				const h = Math.max(1, Math.round(img.height * scale));
				const canvas = document.createElement('canvas');
				canvas.width = w;
				canvas.height = h;
				canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
				outUrl = canvas.toDataURL('image/png');
				note =
					'ImageDecoder unavailable — exported a downscaled first-frame PNG instead of an animated GIF.';
				img.remove();
			}
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not optimize that GIF.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Optimize GIF - iHATEWebP</title>
	<meta
		name="description"
		content="Downscale and reduce colors in a GIF, best-effort, entirely in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Optimize GIF</h1>
	<p class:hidden={files?.length}>
		Re-sample GIF frames at a smaller size and fewer colors. Best-effort browser encode.
	</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif" bind:files />

{#if preview}
	<br />
	<img src={preview} alt="GIF preview" class="m-auto max-h-64" />

	<br />
	<div class="mx-auto grid max-w-sm grid-cols-2 gap-2 text-left">
		<label class="text-sm">Max width <Input type="number" min="32" bind:value={maxWidth} /></label>
		<label class="text-sm"
			>Max colors <Input type="number" min="2" max="256" bind:value={maxColors} /></label
		>
	</div>

	<br />
	<Button disabled={working} onclick={optimize}>
		{working ? 'Optimizing...' : 'Optimize'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if outUrl}
	<br />
	<img src={outUrl} alt="Optimized output" class="m-auto max-h-64" />
	{#if note}
		<p class="mt-2 text-sm text-muted-foreground">{note}</p>
	{/if}
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() =>
			ImageUtils.save(
				outUrl,
				outUrl.startsWith('data:') ? 'optimized_gif.png' : 'optimized.gif'
			)}
	>
		<Save /> Save Result
	</Button>
{/if}
