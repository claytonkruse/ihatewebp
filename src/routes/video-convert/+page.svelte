<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { formatMegabytes } from '$lib/video/bitrate';
	import { encodeVideo } from '$lib/video/encode';
	import { canRecordMp4 } from '$lib/video/mime';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let target: 'mp4' | 'webm' = $state('mp4');
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();
	let mp4Ok = $state(false);

	$effect(() => {
		mp4Ok = canRecordMp4();
		if (!mp4Ok) target = 'webm';
	});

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
			const { blob, extension } = await encodeVideo(
				file,
				{
					bitrate: 4_000_000,
					preferMp4: target === 'mp4'
				},
				(fraction) => (progress = fraction)
			);
			if (target === 'mp4' && extension !== 'mp4') {
				error =
					'This browser recorded WebM instead of MP4. Try Chrome/Edge, or pick WebM as the target.';
			}
			const name = file.name.replace(/\.[^.]+$/, '') + '.' + extension;
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not convert that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Video Format Converter - iHATEWebP</title>
	<meta
		name="description"
		content="Convert MOV, MKV, and other browser-playable videos to MP4 or WebM. Free and private."
	/>
	<meta name="keywords" content="video converter,mov to mp4,mkv to mp4,webm converter" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video Format Converter</h1>
	<p class:hidden={files?.length}>
		Convert a video the browser can play (MOV, MKV, WebM, and more) to MP4 or WebM. Re-encoding stays
		on your device.
	</p>
</hgroup>

<br />
<FileSelector accept="video/*,.mov,.mkv,.avi,.m4v" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>

	<br />
	<h2 class="font-bold">Target format</h2>
	<div class="flex justify-center gap-1">
		<Button
			variant={target === 'mp4' ? 'default' : 'outline'}
			disabled={!mp4Ok}
			onclick={() => (target = 'mp4')}
		>
			MP4{mp4Ok ? '' : ' (unsupported)'}
		</Button>
		<Button variant={target === 'webm' ? 'default' : 'outline'} onclick={() => (target = 'webm')}
			>WebM</Button
		>
	</div>

	<br />
	<Button disabled={working} onclick={convert}
		>{working ? 'Converting...' : 'Convert Video'}</Button
	>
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
	<p>{formatMegabytes(files![0].size)} &rarr; {formatMegabytes(result.size)}</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save Video
	</Button>
{/if}
