<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { videoToGif } from '$lib/gif/from-video';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let fps = $state(8);
	let maxHeight = $state(360);
	let maxColors = $state(128);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();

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

	async function convert() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const blob = await videoToGif(
				file,
				{ fps, maxHeight, maxColors },
				(fraction) => (progress = fraction)
			);
			const name = file.name.replace(/\.[^.]+$/, '') + '.gif';
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not make a GIF from that video.';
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
	<title>Video to GIF - iHATEWebP</title>
	<meta
		name="description"
		content="Turn a video into a GIF in your browser. Free, private, and no uploads."
	/>
	<meta name="keywords" content="video to gif,convert video gif,make gif from video" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video to GIF</h1>
	<p class:hidden={files?.length}>
		Sample frames from a video and save them as an animated GIF. Nothing is uploaded.
	</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>

	<br />
	<div class="mx-auto grid max-w-sm gap-3 text-left">
		<label class="block">
			<span class="font-bold">FPS</span>
			<Input type="number" min="1" max="15" bind:value={fps} />
		</label>
		<label class="block">
			<span class="font-bold">Max height (px)</span>
			<Input type="number" min="64" max="1080" step="1" bind:value={maxHeight} />
		</label>
		<label class="block">
			<span class="font-bold">Colors</span>
			<Input type="number" min="2" max="256" bind:value={maxColors} />
		</label>
	</div>

	<br />
	<Button disabled={working} onclick={convert}>{working ? 'Converting...' : 'Make GIF'}</Button>

	{#if working}
		<p class="mt-2 text-sm">Sampling frames…</p>
		<Progress value={progress} max={1} />
	{/if}

	{#if error}
		<p class="mt-2 text-destructive">{error}</p>
	{/if}

	{#if result}
		<br />
		<h2 class="font-bold">Result</h2>
		<img src={result.url} alt="GIF preview" class="checkerboard m-auto max-h-64" />
		<p>{formatSize(result.size)}</p>
		<br />
		<Button
			class="gap-1 bg-green-700 text-primary-foreground"
			onclick={() => ImageUtils.save(result!.url, result!.name)}
		>
			<Save /> Save GIF
		</Button>
	{/if}
{/if}
