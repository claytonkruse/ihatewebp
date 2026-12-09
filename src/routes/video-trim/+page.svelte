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
	let duration = $state(0);
	let start = $state(0);
	let end = $state(0);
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
		duration = Number.isFinite(video.duration) ? video.duration : 0;
		start = 0;
		end = duration;
	}

	async function trim() {
		const file = files?.[0];
		if (!file) return;
		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const { blob, extension } = await encodeVideo(
				file,
				{ start: Number(start), end: Number(end) },
				(f) => (progress = f)
			);
			result = {
				url: URL.createObjectURL(blob),
				name: file.name.replace(/\.[^.]+$/, '') + '_trim.' + extension
			};
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not trim that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Trim Video - iHATEWebP</title>
	<meta name="description" content="Cut a video to a start and end time in your browser." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Trim Video</h1>
	<p class:hidden={files?.length}>Keep only the slice between start and end seconds.</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64" onloadedmetadata={onLoadedMetadata}
	></video>
	{#if duration}
		<p class="text-sm text-muted-foreground">Duration: {duration.toFixed(2)}s</p>
	{/if}

	<br />
	<div class="mx-auto grid max-w-sm grid-cols-2 gap-2 text-left">
		<label class="text-sm">Start (s) <Input type="number" min="0" step="0.1" bind:value={start} /></label>
		<label class="text-sm">End (s) <Input type="number" min="0" step="0.1" bind:value={end} /></label>
	</div>

	<br />
	<Button disabled={working} onclick={trim}>{working ? 'Trimming...' : 'Trim'}</Button>

	{#if working}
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
