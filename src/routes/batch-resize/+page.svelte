<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let width = $state(800);
	let height = $state(600);
	let lock = $state(true);
	let working = $state(false);
	let done = $state(0);
	let error = $state('');

	async function run() {
		if (!files?.length) return;
		working = true;
		done = 0;
		error = '';
		try {
			const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
			for (const file of files) {
				const dataURL = await ImageUtils.readDataURL(file);
				const img = await ImageUtils.loadURL(dataURL);
				let w = Math.max(1, Math.round(Number(width) || 1));
				let h = Math.max(1, Math.round(Number(height) || 1));
				if (lock) h = Math.max(1, Math.round((w * img.height) / img.width));
				img.remove();
				const out = await ImageUtils.resize(dataURL, w, h, 'png');
				const name = file.name.replace(/\.[^.]+$/, '') + `_${w}x${h}.png`;
				await writer.add(name, new zip.HttpReader(out));
				done++;
			}
			const blob = await writer.close();
			ImageUtils.save(URL.createObjectURL(blob), 'resized.zip');
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not resize those images.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Batch Resize Images - iHATEWebP</title>
	<meta
		name="description"
		content="Resize many images at once and download them as a ZIP. Free and private."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Batch Resize</h1>
	<p class:hidden={files?.length}>Resize many images and download them as one ZIP.</p>
</hgroup>

<br />
<FileSelector accept="image/*" multiple preview bind:files />

{#if files?.length}
	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-2 text-left">
		<label class="text-sm">Width <Input type="number" bind:value={width} /></label>
		<label class="text-sm"
			>Height <Input type="number" bind:value={height} disabled={lock} /></label
		>
	</div>
	<br />
	<Button variant={lock ? 'default' : 'outline'} onclick={() => (lock = !lock)}>
		{lock ? 'Keep aspect ratio' : 'Force exact size'}
	</Button>

	<br />
	<Button class="gap-1 bg-green-700 text-primary-foreground" disabled={working} onclick={run}>
		<Save />
		{working ? `Resizing ${done}/${files.length}…` : 'Resize & Save ZIP'}
	</Button>

	{#if working}
		<br />
		<Progress value={(done / files.length) * 100} class="mx-auto max-w-md" />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
