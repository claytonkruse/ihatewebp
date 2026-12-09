<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let src = $state('');
	let imgW = $state(0);
	let imgH = $state(0);
	let x = $state(0);
	let y = $state(0);
	let width = $state(100);
	let height = $state(100);
	let out = $state('');
	let error = $state('');

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				out = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			const img = await ImageUtils.loadURL(src);
			imgW = img.width;
			imgH = img.height;
			x = 0;
			y = 0;
			width = img.width;
			height = img.height;
			img.remove();
			out = '';
			error = '';
		})();
	});

	async function crop() {
		error = '';
		try {
			const sx = Math.max(0, Math.min(imgW - 1, Math.trunc(Number(x)) || 0));
			const sy = Math.max(0, Math.min(imgH - 1, Math.trunc(Number(y)) || 0));
			const sw = Math.max(1, Math.min(imgW - sx, Math.trunc(Number(width)) || 1));
			const sh = Math.max(1, Math.min(imgH - sy, Math.trunc(Number(height)) || 1));
			x = sx;
			y = sy;
			width = sw;
			height = sh;

			const img = await ImageUtils.loadURL(src);
			const canvas = document.createElement('canvas');
			canvas.width = sw;
			canvas.height = sh;
			canvas.getContext('2d')!.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
			out = canvas.toDataURL('image/png');
			img.remove();
		} catch {
			error = 'Could not crop that GIF.';
		}
	}
</script>

<svelte:head>
	<title>Crop GIF - iHATEWebP</title>
	<meta
		name="description"
		content="Crop a GIF to a still PNG. Animation re-encoding is not supported here."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Crop GIF</h1>
	<p class:hidden={files?.length}>
		Load a GIF (first frame is used) and crop to a still PNG.
	</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif,image/*" bind:files />

{#if src}
	<br />
	<img src={src} alt="GIF first frame" class="m-auto max-h-64" />
	<p class="text-sm text-muted-foreground">{imgW}×{imgH}</p>

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-2 text-left">
		<label class="text-sm">X <Input type="number" bind:value={x} /></label>
		<label class="text-sm">Y <Input type="number" bind:value={y} /></label>
		<label class="text-sm">Width <Input type="number" bind:value={width} /></label>
		<label class="text-sm">Height <Input type="number" bind:value={height} /></label>
	</div>

	<br />
	<Button onclick={crop}>Crop to PNG</Button>
	<p class="mt-2 text-sm text-muted-foreground">
		Limitation: browsers expose GIFs as a single image, so this crops the first frame only and
		cannot re-encode the animation.
	</p>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if out}
	<br />
	<img src={out} alt="Cropped still" class="m-auto max-h-64" />
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(out, 'cropped_gif.png')}
	>
		<Save /> Save PNG
	</Button>
{/if}
