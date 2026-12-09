<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { encodeBmp } from '$lib/formats/bmp';
	import { encodeTga } from '$lib/formats/tga';
	import { encodeTiff } from '$lib/formats/tiff';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'Why can’t my browser save BMP or TIFF normally?',
			a: 'Canvas export usually covers PNG, JPEG, WebP, and sometimes AVIF. These less common formats use small encoders that still run locally.'
		},
		{
			q: 'Are my files uploaded?',
			a: 'No. Encoding happens in your browser. Nothing is sent to a server.'
		}
	];

	let files: FileList | undefined = $state();
	let src = $state('');
	let error = $state('');

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
		})();
	});

	async function exportAs(kind: 'bmp' | 'tiff' | 'tga') {
		if (!src || !files?.[0]) return;
		error = '';
		try {
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			const buffer =
				kind === 'bmp'
					? encodeBmp(imageData)
					: kind === 'tiff'
						? encodeTiff(imageData)
						: encodeTga(imageData);
			const mime = kind === 'bmp' ? 'image/bmp' : kind === 'tiff' ? 'image/tiff' : 'image/x-targa';
			const blob = new Blob([new Uint8Array(buffer)], { type: mime });
			const name = files[0].name.replace(/\.[^.]+$/, '') + '.' + kind;
			ImageUtils.save(URL.createObjectURL(blob), name);
			canvas.remove();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not encode that format.';
		}
	}
</script>

<svelte:head>
	<title>Export BMP, TIFF & TGA - iHATEWebP</title>
	<meta
		name="description"
		content="Export an image as BMP, TIFF, or TGA in your browser. Free, private, and no uploads."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Export BMP, TIFF & TGA</h1>
	<p class:hidden={files?.length}>
		Save uncommon image formats with small in-browser encoders — no upload required.
	</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="image/*" preview bind:files>
	{#if src}
		<br />
		<ImagePreview {src} />
	{/if}
</FileSelector>

{#if src}
	<br />
	<div class="flex flex-wrap justify-center gap-1">
		<SaveButton label="Save BMP" onsave={() => exportAs('bmp')} />
		<SaveButton label="Save TIFF" onsave={() => exportAs('tiff')} />
		<SaveButton label="Save TGA" onsave={() => exportAs('tga')} />
	</div>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
