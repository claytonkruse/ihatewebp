<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Save } from '$lib/icons';
	import { ImageUtils } from '$lib/imageUtils';
	import { encodeWav } from '$lib/audioProcess';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let working = $state(false);
	let error = $state('');
	let resultURL = $state('');
	let resultName = $state('');
	let duration = $state(0);

	$effect(() => {
		return () => {
			if (sourceURL) URL.revokeObjectURL(sourceURL);
			if (resultURL) URL.revokeObjectURL(resultURL);
		};
	});

	$effect(() => {
		const file = files?.[0];
		if (resultURL) URL.revokeObjectURL(resultURL);
		resultURL = '';
		error = '';
		duration = 0;
		if (!file) {
			if (sourceURL) URL.revokeObjectURL(sourceURL);
			sourceURL = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		return () => URL.revokeObjectURL(url);
	});

	async function extract() {
		const file = files?.[0];
		if (!file) return;

		working = true;
		error = '';
		if (resultURL) URL.revokeObjectURL(resultURL);
		resultURL = '';

		try {
			const ctx = new AudioContext();
			const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
			await ctx.close();

			const channels: Float32Array[] = [];
			for (let c = 0; c < buffer.numberOfChannels; c++) {
				channels.push(buffer.getChannelData(c));
			}
			duration = buffer.duration;
			const wav = encodeWav(channels, buffer.sampleRate);
			const blob = new Blob([wav], { type: 'audio/wav' });
			const base = file.name.replace(/\.[^.]+$/, '');
			resultName = base + '_audio.wav';
			resultURL = URL.createObjectURL(blob);
		} catch (err) {
			error =
				err instanceof Error
					? err.message
					: 'Could not extract audio. The browser may not decode that video/audio format.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Extract Audio from Video - iHATEWebP</title>
	<meta
		name="description"
		content="Extract the audio track from a video and save it as WAV. Free, and the file never leaves your device."
	/>
	<meta name="keywords" content="extract audio,video to audio,save audio track,wav" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract Audio</h1>
	<p class:hidden={files?.length}>
		Pull the audio track out of a video and save it as WAV. The file never leaves your device.
	</p>
</hgroup>

<br />
<FileSelector accept="video/*,audio/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -- the video is the user's own file -->
	<video class="m-auto max-h-64" controls src={sourceURL}></video>

	<br />
	<Button disabled={working} onclick={extract}>
		{working ? 'Extracting…' : 'Extract audio as WAV'}
	</Button>
{/if}

{#if resultURL}
	<br />
	<p class="text-sm text-muted-foreground">
		Extracted {duration.toFixed(2)} seconds of audio.
	</p>
	<audio class="m-auto w-full max-w-xl" controls src={resultURL}></audio>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(resultURL, resultName)}
	>
		<Save /> Save WAV
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
