<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { formatMegabytes } from '$lib/video/bitrate';
	import { encodeVideo } from '$lib/video/encode';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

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

	const faqItems = [
		{
			q: 'Is trimming lossless?',
			a: 'This tool re-encodes the selected range in your browser rather than cutting without re-encode.'
		},
		{ q: 'Can I set exact times?', a: 'Yes. Choose start and end times after the video loads.' },
		{ q: 'Do you keep a copy?', a: 'No. Your video never leaves this tab.' }
	];
</script>

<svelte:head>
	<title>Trim a Video - iHATEWebP</title>
	<meta
		name="description"
		content="Cut the start and end of a video in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Trim a Video</h1>
	<p class:hidden={files?.length}>
		Keep only the slice you want. Re-encoding stays on your device.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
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
	<SaveButton dataURL={result!.url} filename={result!.name} thing="Video" />
{/if}

<ToolFaq items={faqItems} />
