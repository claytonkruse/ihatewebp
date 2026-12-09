<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { applyGain, cloneBuffer, encodeWav } from '$lib/tools/wav';
	import { decodeAudioFile, getAudioContext } from '../audio-trim/load';

	let files: FileList | undefined = $state();
	let buffer: AudioBuffer | undefined = $state();
	let gain = $state(1);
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
			} catch {
				error = 'Could not decode that audio file.';
				buffer = undefined;
			}
		})();
	});

	async function apply() {
		if (!buffer || !files?.[0]) return;
		working = true;
		error = '';
		try {
			const copy = cloneBuffer(getAudioContext(), buffer);
			applyGain(copy, Number(gain));
			resultUrl = URL.createObjectURL(encodeWav(copy));
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not adjust volume.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Audio Volume - iHATEWebP</title>
	<meta name="description" content="Multiply audio gain and export a WAV file in your browser." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Audio Volume</h1>
	<p class:hidden={files?.length}>Apply a gain multiplier and export WAV.</p>
</hgroup>

<br />
<FileSelector accept="audio/*,video/*" bind:files />

{#if buffer}
	<br />
	<label class="inline-flex items-center gap-2 text-sm">
		Gain
		<Input type="number" min="0" step="0.1" bind:value={gain} class="w-28" />
	</label>
	<br />
	<br />
	<Button disabled={working} onclick={apply}>{working ? 'Processing...' : 'Apply Gain'}</Button>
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
			ImageUtils.save(resultUrl, files![0].name.replace(/\.[^.]+$/, '') + '_volume.wav')}
	>
		<Save /> Save WAV
	</Button>
{/if}
