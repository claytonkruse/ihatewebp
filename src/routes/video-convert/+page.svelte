<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { encodeVideo } from '../video-compress/encode';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let preferMp4 = $state(false);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; extension: string } | undefined = $state();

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
				{ preferMp4 },
				(f) => (progress = f)
			);
			result = {
				url: URL.createObjectURL(blob),
				name: file.name.replace(/\.[^.]+$/, '') + '_converted.' + extension,
				extension
			};
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not convert that video.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Convert Video - iHATEWebP</title>
	<meta
		name="description"
		content="Convert a playable video to WebM or MP4 with MediaRecorder in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Convert Video</h1>
	<p class:hidden={files?.length}>Re-encode a video to WebM or MP4 using your browser's recorder.</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>

	<br />
	<h2 class="font-bold">Format</h2>
	<div class="flex justify-center gap-1">
		<Button variant={!preferMp4 ? 'default' : 'outline'} onclick={() => (preferMp4 = false)}>
			WebM
		</Button>
		<Button variant={preferMp4 ? 'default' : 'outline'} onclick={() => (preferMp4 = true)}>
			MP4
		</Button>
	</div>
	<p class="mt-1 text-sm text-muted-foreground">
		Falls back to whatever MediaRecorder supports in this browser.
	</p>

	<br />
	<Button disabled={working} onclick={convert}>
		{working ? 'Converting...' : 'Convert'}
	</Button>

	{#if working}
		<p class="mt-2 text-sm">Converts in real time — keep this tab visible.</p>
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
	<p class="text-sm">Output: .{result.extension}</p>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save Video
	</Button>
{/if}
