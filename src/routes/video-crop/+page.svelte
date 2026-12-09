<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { encodeVideo } from '../video-compress/encode';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let vidW = $state(0);
	let vidH = $state(0);
	let x = $state(0);
	let y = $state(0);
	let width = $state(100);
	let height = $state(100);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string } | undefined = $state();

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
		return () => URL.revokeObjectURL(url);
	});

	function onLoadedMetadata(e: Event) {
		const video = e.currentTarget as HTMLVideoElement;
		vidW = video.videoWidth;
		vidH = video.videoHeight;
		x = 0;
		y = 0;
		width = vidW;
		height = vidH;
	}

	async function crop() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const sx = Math.max(0, Math.min(vidW - 2, Math.trunc(Number(x)) || 0));
			const sy = Math.max(0, Math.min(vidH - 2, Math.trunc(Number(y)) || 0));
			const sw = Math.max(2, Math.min(vidW - sx, Math.trunc(Number(width)) || 2));
			const sh = Math.max(2, Math.min(vidH - sy, Math.trunc(Number(height)) || 2));
			x = sx;
			y = sy;
			width = sw;
			height = sh;

			const { blob, extension } = await encodeVideo(
				file,
				{ crop: { x: sx, y: sy, width: sw, height: sh } },
				(f) => (progress = f)
			);
			result = {
				url: URL.createObjectURL(blob),
				name: file.name.replace(/\.[^.]+$/, '') + '_crop.' + extension
			};
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not crop that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Crop Video - iHATEWebP</title>
	<meta name="description" content="Crop a video to an x/y/width/height region in your browser." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Crop Video</h1>
	<p class:hidden={files?.length}>Record only a rectangular region of each frame.</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64" onloadedmetadata={onLoadedMetadata}
	></video>
	{#if vidW}
		<p class="text-sm text-muted-foreground">{vidW}×{vidH}</p>
	{/if}

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-2 text-left">
		<label class="text-sm">X <Input type="number" bind:value={x} /></label>
		<label class="text-sm">Y <Input type="number" bind:value={y} /></label>
		<label class="text-sm">Width <Input type="number" bind:value={width} /></label>
		<label class="text-sm">Height <Input type="number" bind:value={height} /></label>
	</div>

	<br />
	<Button disabled={working} onclick={crop}>{working ? 'Cropping...' : 'Crop'}</Button>

	{#if working}
		<p class="mt-2 text-sm">Records in real time — keep this tab visible.</p>
		<Progress value={progress} max={1} class="mt-2" />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={result.url} controls class="m-auto max-h-64"></video>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save Video
	</Button>
{/if}
