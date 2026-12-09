<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { applyFade, cloneBuffer, encodeWav } from '$lib/tools/wav';
	import { decodeAudioFile, getAudioContext } from '../audio-trim/load';

	let files: FileList | undefined = $state();
	let buffer: AudioBuffer | undefined = $state();
	let fadeIn = $state(1);
	let fadeOut = $state(1);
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
			applyFade(copy, Number(fadeIn), Number(fadeOut));
			resultUrl = URL.createObjectURL(encodeWav(copy));
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not apply fade.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Audio Fade - iHATEWebP</title>
	<meta name="description" content="Add fade in and fade out to audio and export WAV." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Audio Fade</h1>
	<p class:hidden={files?.length}>Apply fade-in and fade-out durations, then export WAV.</p>
</hgroup>

<br />
<FileSelector accept="audio/*,video/*" bind:files />

{#if buffer}
	<br />
	<p class="text-sm text-muted-foreground">Duration: {buffer.duration.toFixed(2)}s</p>
	<div class="mx-auto grid max-w-sm grid-cols-2 gap-2 text-left">
		<label class="text-sm"
			>Fade in (s) <Input type="number" min="0" step="0.1" bind:value={fadeIn} /></label
		>
		<label class="text-sm"
			>Fade out (s) <Input type="number" min="0" step="0.1" bind:value={fadeOut} /></label
		>
	</div>
	<br />
	<Button disabled={working} onclick={apply}>{working ? 'Processing...' : 'Apply Fade'}</Button>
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
			ImageUtils.save(resultUrl, files![0].name.replace(/\.[^.]+$/, '') + '_fade.wav')}
	>
		<Save /> Save WAV
	</Button>
{/if}
