<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { encodeWav, trimBuffer } from '$lib/tools/wav';
	import { decodeAudioFile, getAudioContext } from './load';

	let files: FileList | undefined = $state();
	let buffer: AudioBuffer | undefined = $state();
	let start = $state(0);
	let end = $state(0);
	let working = $state(false);
	let error = $state('');
	let resultUrl = $state('');

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			buffer = undefined;
			return;
		}
		(async () => {
			error = '';
			resultUrl = '';
			try {
				buffer = await decodeAudioFile(file);
				start = 0;
				end = buffer.duration;
			} catch {
				error = 'Could not decode that audio file.';
				buffer = undefined;
			}
		})();
	});

	async function trim() {
		if (!buffer || !files?.[0]) return;
		working = true;
		error = '';
		try {
			const trimmed = trimBuffer(getAudioContext(), buffer, Number(start), Number(end));
			const blob = encodeWav(trimmed);
			resultUrl = URL.createObjectURL(blob);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not trim that audio.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Trim Audio - iHATEWebP</title>
	<meta name="description" content="Trim an audio file to a start and end time and export WAV." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Trim Audio</h1>
	<p class:hidden={files?.length}>Cut audio between start and end seconds, then export WAV.</p>
</hgroup>

<br />
<FileSelector accept="audio/*,video/*" bind:files />

{#if buffer}
	<br />
	<p class="text-sm text-muted-foreground">
		{buffer.duration.toFixed(2)}s · {buffer.numberOfChannels} ch · {buffer.sampleRate} Hz
	</p>
	<div class="mx-auto grid max-w-sm grid-cols-2 gap-2 text-left">
		<label class="text-sm">Start (s) <Input type="number" min="0" step="0.01" bind:value={start} /></label>
		<label class="text-sm">End (s) <Input type="number" min="0" step="0.01" bind:value={end} /></label>
	</div>
	<br />
	<Button disabled={working} onclick={trim}>{working ? 'Trimming...' : 'Trim to WAV'}</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if resultUrl}
	<br />
	<audio src={resultUrl} controls class="m-auto"></audio>
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() =>
			ImageUtils.save(resultUrl, files![0].name.replace(/\.[^.]+$/, '') + '_trim.wav')}
	>
		<Save /> Save WAV
	</Button>
{/if}
