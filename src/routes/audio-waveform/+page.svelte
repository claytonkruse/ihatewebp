<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { decodeAudioFile } from '../audio-trim/load';
	import { drawWaveform } from './draw';

	let files: FileList | undefined = $state();
	let buffer: AudioBuffer | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let error = $state('');
	let preview = $state('');

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			buffer = undefined;
			preview = '';
			return;
		}
		(async () => {
			error = '';
			preview = '';
			try {
				buffer = await decodeAudioFile(file);
			} catch {
				error = 'Could not decode that audio file.';
				buffer = undefined;
			}
		})();
	});

	$effect(() => {
		if (!buffer || !canvasEl) return;
		canvasEl.width = 800;
		canvasEl.height = 200;
		drawWaveform(canvasEl, buffer);
		preview = canvasEl.toDataURL('image/png');
	});
</script>

<svelte:head>
	<title>Audio Waveform - iHATEWebP</title>
	<meta name="description" content="Draw a waveform preview from an audio file on a canvas." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Audio Waveform</h1>
	<p class:hidden={files?.length}>Visualize an audio file as a peak waveform.</p>
</hgroup>

<br />
<FileSelector accept="audio/*,video/*" bind:files />

{#if buffer}
	<br />
	<p class="text-sm text-muted-foreground">
		{buffer.duration.toFixed(2)}s · {buffer.sampleRate} Hz
	</p>
	<canvas bind:this={canvasEl} class="m-auto max-w-full border" width="800" height="200"></canvas>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if preview}
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() =>
			ImageUtils.save(preview, files![0].name.replace(/\.[^.]+$/, '') + '_waveform.png')}
	>
		<Save /> Save PNG
	</Button>
{/if}
