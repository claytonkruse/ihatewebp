<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { compressVideo, type Preset } from './encode';

	const PRESETS: Preset[] = [
		{ label: 'Small', height: 480, bitrate: 1_000_000 },
		{ label: 'Balanced', height: 720, bitrate: 2_500_000 },
		{ label: 'High', height: 1080, bitrate: 5_000_000 }
	];

	let files: FileList | undefined = $state();
	let preset: Preset = $state(PRESETS[1]);
	let sourceURL = $state('');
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

	async function compress() {
		const file = files?.[0];
		if (!file) return;

		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const { blob, extension } = await compressVideo(file, preset, (fraction) => {
				progress = fraction;
			});
			const name = file.name.replace(/\.[^.]+$/, '') + '_compressed.' + extension;
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not compress that video.';
		} finally {
			working = false;
		}
	}

	function formatSize(bytes: number): string {
		return (bytes / 1024 / 1024).toFixed(1) + ' MB';
	}
</script>

<svelte:head>
	<title>Compress a Video - iHATEWebP</title>
	<meta
		name="description"
		content="Make a video smaller by lowering its resolution and bitrate. Free, and the video never leaves your device."
	/>
	<meta name="keywords" content="video compressor,compress video,shrink video,reduce video size" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video Compressor</h1>
	<p class:hidden={files?.length}>
		Make a video smaller by lowering its resolution and bitrate. The video never leaves your device.
	</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -- the video is the user's own file, so there are no caption tracks -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>

	<br />
	<h2 class="font-bold">Quality</h2>
	<div class="flex justify-center gap-1">
		{#each PRESETS as p (p.label)}
			<Button variant={p === preset ? 'default' : 'outline'} onclick={() => (preset = p)}>
				{p.label}
			</Button>
		{/each}
	</div>
	<p class="mt-1 text-sm text-muted-foreground">
		Up to {preset.height}p at {preset.bitrate / 1_000_000} Mbps
	</p>

	<br />
	<Button disabled={working} onclick={compress}>
		{working ? 'Compressing...' : 'Compress Video'}
	</Button>

	{#if working}
		<p class="mt-2 text-sm">
			Video compresses in real time, so keep this tab open and visible until it finishes.
		</p>
		<Progress value={progress} max={1} />
	{/if}

	{#if error}
		<p class="mt-2 text-destructive">{error}</p>
	{/if}

	{#if result}
		<br />
		<h2 class="font-bold">Result</h2>
		<!-- svelte-ignore a11y_media_has_caption -- the video is the user's own file, so there are no caption tracks -->
		<video src={result.url} controls class="m-auto max-h-64"></video>
		<p>{formatSize(files![0].size)} &rarr; {formatSize(result.size)}</p>

		<br />
		<Button
			class="gap-1 bg-green-700 text-primary-foreground"
			onclick={() => ImageUtils.save(result!.url, result!.name)}
		>
			<Save /> Save Video
		</Button>
	{/if}
{/if}
