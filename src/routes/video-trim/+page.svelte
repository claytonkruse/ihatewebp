<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { formatMegabytes } from '$lib/video/bitrate';
	import { encodeVideo } from '$lib/video/encode';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let duration = $state(0);
	let start = $state(0);
	let end = $state(0);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			duration = 0;
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		result = undefined;
		error = '';
		const video = document.createElement('video');
		video.preload = 'metadata';
		video.src = url;
		video.addEventListener('loadedmetadata', () => {
			duration = video.duration || 0;
			start = 0;
			end = duration;
		});
		return () => URL.revokeObjectURL(url);
	});

	async function trim() {
		const file = files?.[0];
		if (!file) return;
		if (!(end > start)) {
			error = 'End time must be after the start time.';
			return;
		}
		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const { blob, extension } = await encodeVideo(
				file,
				{ bitrate: 2_500_000, start, end, preferMp4: true },
				(fraction) => (progress = fraction)
			);
			const name = file.name.replace(/\.[^.]+$/, '') + '_trim.' + extension;
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not trim that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Video Trimmer - iHATEWebP</title>
	<meta
		name="description"
		content="Keep only part of a video. Free, private, and no uploads."
	/>
	<meta name="keywords" content="video trimmer,trim video,cut video,clip video" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video Trimmer</h1>
	<p class:hidden={files?.length}>Keep only a slice of a video. Re-encoding happens on your device.</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>
	{#if duration}
		<p class="mt-1 text-sm text-muted-foreground">Duration {duration.toFixed(2)}s</p>
	{/if}

	<br />
	<div class="mx-auto grid max-w-sm grid-cols-2 gap-3 text-left">
		<label>
			<span class="font-bold">Start (s)</span>
			<Input type="number" min="0" max={duration} step="0.1" bind:value={start} />
		</label>
		<label>
			<span class="font-bold">End (s)</span>
			<Input type="number" min="0" max={duration} step="0.1" bind:value={end} />
		</label>
	</div>

	<br />
	<Button disabled={working} onclick={trim}>{working ? 'Trimming...' : 'Trim Video'}</Button>
	{#if working}
		<p class="mt-2 text-sm">Keep this tab visible while it re-encodes in real time.</p>
		<Progress value={progress} max={1} />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	<h2 class="font-bold">Result</h2>
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={result.url} controls class="m-auto max-h-64"></video>
	<p>{formatMegabytes(result.size)}</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save Video
	</Button>
{/if}
