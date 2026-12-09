<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { encodeWav } from '$lib/audioProcess';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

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

	const faqItems = [
		{ q: 'What output format is used?', a: 'WAV, decoded locally from the media file.' },
		{
			q: 'Can I use audio files too?',
			a: 'Yes. Video or audio inputs the browser can decode are supported.'
		},
		{ q: 'Is the media uploaded?', a: 'No. Extraction happens entirely in your browser.' }
	];
</script>

<svelte:head>
	<title>Extract Audio from Video - iHATEWebP</title>
	<meta
		name="description"
		content="Pull a video soundtrack and save it as WAV in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract Audio from Video</h1>
	<p class:hidden={files?.length}>
		Separate the audio track from a video and download it as a WAV file.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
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
	<SaveButton dataURL={resultURL} filename={resultName} thing="WAV" />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
