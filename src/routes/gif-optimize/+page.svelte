<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { decodeGifFile } from '$lib/gif/decode';
	import { encodeGif } from '$lib/gif/encode';
	import { optimizeHints } from '$lib/gif/optimize';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	type Level = 'light' | 'medium' | 'heavy';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let level: Level = $state('medium');
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();
	let hintText = $state('');

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			hintText = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		result = undefined;
		error = '';
		return () => URL.revokeObjectURL(url);
	});

	async function optimize() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const gif = await decodeGifFile(file);
			progress = 0.35;
			const hints = optimizeHints(
				gif.width,
				gif.height,
				gif.frames.length,
				file.size,
				level
			);
			hintText = `${hints.maxColors} colors, ${Math.round(hints.scale * 100)}% scale, keep every ${hints.frameStep} frame(s)`;
			const blob = encodeGif(gif.frames, hints);
			progress = 1;
			const name = file.name.replace(/\.[^.]+$/, '') + '_optimized.gif';
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not optimize that GIF.';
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
	<title>GIF Optimizer - iHATEWebP</title>
	<meta
		name="description"
		content="Shrink a GIF by reducing colors, resolution, and frame count. Free and private."
	/>
	<meta name="keywords" content="gif optimizer,compress gif,shrink gif,reduce gif size" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">GIF Optimizer</h1>
	<p class:hidden={files?.length}>
		Reduce a GIF's file size by lowering colors, scale, and frame rate. Nothing is uploaded.
	</p>
</hgroup>

<br />
<FileSelector accept="image/gif,.gif" bind:files />

{#if sourceURL}
	<br />
	<img src={sourceURL} alt="GIF preview" class="checkerboard m-auto max-h-64" />
	{#if files?.[0]}
		<p class="mt-1 text-sm text-muted-foreground">{formatSize(files[0].size)}</p>
	{/if}

	<br />
	<h2 class="font-bold">Aggressiveness</h2>
	<div class="flex justify-center gap-1">
		{#each ['light', 'medium', 'heavy'] as l (l)}
			<Button variant={level === l ? 'default' : 'outline'} onclick={() => (level = l as Level)}>
				{l[0].toUpperCase() + l.slice(1)}
			</Button>
		{/each}
	</div>

	<br />
	<Button disabled={working} onclick={optimize}
		>{working ? 'Optimizing...' : 'Optimize GIF'}</Button
	>
	{#if working}
		<Progress class="mt-2" value={progress} max={1} />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	{#if hintText}
		<p class="text-sm text-muted-foreground">{hintText}</p>
	{/if}
	<h2 class="font-bold">Result</h2>
	<img src={result.url} alt="Optimized GIF" class="checkerboard m-auto max-h-64" />
	<p>{formatSize(files![0].size)} &rarr; {formatSize(result.size)}</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save GIF
	</Button>
{/if}
