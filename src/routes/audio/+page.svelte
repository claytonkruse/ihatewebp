<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Slider } from '$lib/components/ui/slider';
	import {
		applyEnvelope,
		clampTrim,
		encodeWav,
		secToSample,
		sliceChannels,
		waveformPeaks
	} from '$lib/audioProcess';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let duration = $state(0);
	let sampleRate = $state(44100);
	let channels: Float32Array[] = $state([]);
	let peaks: { min: number; max: number }[] = $state([]);
	let error = $state('');
	let working = $state(false);
	let resultURL = $state('');
	let resultName = $state('');

	let trimStart = $state(0);
	let trimEnd = $state(0);
	let volume = $state(100);
	let fadeIn = $state(0);
	let fadeOut = $state(0);

	let waveformCanvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		return () => {
			if (sourceURL) URL.revokeObjectURL(sourceURL);
			if (resultURL) URL.revokeObjectURL(resultURL);
		};
	});

	$effect(() => {
		drawWaveform(peaks, trimStart, trimEnd, duration);
	});

	function drawWaveform(
		p: { min: number; max: number }[],
		start: number,
		end: number,
		dur: number
	) {
		const canvas = waveformCanvas;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const w = canvas.width;
		const h = canvas.height;
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--muted') || '#27272a';
		ctx.fillRect(0, 0, w, h);

		if (!p.length || dur <= 0) return;

		const mid = h / 2;
		ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue('--primary') || '#e4e4e7';
		ctx.beginPath();
		for (let i = 0; i < p.length; i++) {
			const x = (i / p.length) * w;
			const y1 = mid + p[i].min * mid * 0.9;
			const y2 = mid + p[i].max * mid * 0.9;
			ctx.moveTo(x, y1);
			ctx.lineTo(x, y2);
		}
		ctx.stroke();

		const x0 = (start / dur) * w;
		const x1 = (end / dur) * w;
		ctx.fillStyle = 'rgba(34, 197, 94, 0.15)';
		ctx.fillRect(x0, 0, Math.max(1, x1 - x0), h);
		ctx.strokeStyle = 'rgb(34, 197, 94)';
		ctx.beginPath();
		ctx.moveTo(x0, 0);
		ctx.lineTo(x0, h);
		ctx.moveTo(x1, 0);
		ctx.lineTo(x1, h);
		ctx.stroke();
	}

	async function onchange() {
		error = '';
		if (sourceURL) URL.revokeObjectURL(sourceURL);
		if (resultURL) URL.revokeObjectURL(resultURL);
		sourceURL = '';
		resultURL = '';
		channels = [];
		peaks = [];
		duration = 0;

		const file = files?.[0];
		if (!file) return;

		const url = URL.createObjectURL(file);
		sourceURL = url;

		try {
			const ctx = new AudioContext();
			const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
			await ctx.close();

			const chans: Float32Array[] = [];
			for (let c = 0; c < buffer.numberOfChannels; c++) {
				chans.push(buffer.getChannelData(c).slice());
			}
			channels = chans;
			sampleRate = buffer.sampleRate;
			duration = buffer.duration;
			trimStart = 0;
			trimEnd = buffer.duration;
			peaks = waveformPeaks(chans[0] ?? new Float32Array(), 400);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not decode that audio file.';
		}
	}

	async function exportAudio() {
		if (!channels.length) return;
		working = true;
		error = '';
		if (resultURL) URL.revokeObjectURL(resultURL);
		resultURL = '';

		try {
			const clamped = clampTrim({ startSec: trimStart, endSec: trimEnd }, duration);
			const startSample = secToSample(clamped.startSec, sampleRate, channels[0].length);
			const endSample = secToSample(clamped.endSec, sampleRate, channels[0].length);
			const sliced = sliceChannels(channels, startSample, endSample);
			const fadeInSamples = Math.round(Math.max(0, Number(fadeIn)) * sampleRate);
			const fadeOutSamples = Math.round(Math.max(0, Number(fadeOut)) * sampleRate);
			const processed = applyEnvelope(
				sliced,
				Math.max(0, volume) / 100,
				fadeInSamples,
				fadeOutSamples
			);
			const wav = encodeWav(processed, sampleRate);
			const blob = new Blob([wav], { type: 'audio/wav' });
			const base = (files?.[0]?.name ?? 'audio').replace(/\.[^.]+$/, '');
			resultName = base + '_edited.wav';
			resultURL = URL.createObjectURL(blob);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not export that audio.';
		} finally {
			working = false;
		}
	}

	function formatTime(sec: number): string {
		if (!Number.isFinite(sec)) return '0:00';
		const m = Math.floor(sec / 60);
		const s = (sec % 60).toFixed(2).padStart(5, '0');
		return `${m}:${s}`;
	}

	const faqItems = [
		{
			q: 'What format do I get?',
			a: 'Export is WAV so edits stay uncompressed and easy to reuse.'
		},
		{ q: 'Does my audio get uploaded?', a: 'No. Decoding and processing stay on your device.' },
		{
			q: 'Can I fade the ends?',
			a: 'Yes. Set fade-in and fade-out lengths in seconds before exporting.'
		}
	];
</script>

<svelte:head>
	<title>Edit Audio in Your Browser - iHATEWebP</title>
	<meta
		name="description"
		content="Trim audio, change volume, add fades, and export WAV in your browser. Free and private — no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Edit Audio in Your Browser</h1>
	<p class:hidden={files?.length}>
		Trim a clip, adjust volume, add fade in/out, and preview the waveform before exporting WAV.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="audio/*" bind:files {onchange} />

{#if sourceURL}
	<br />
	<audio class="m-auto w-full max-w-xl" controls src={sourceURL}></audio>

	<br />
	<h2 class="font-bold">Waveform</h2>
	<canvas
		bind:this={waveformCanvas}
		width="800"
		height="160"
		class="m-auto max-w-full rounded-md border border-border"
	></canvas>
	<p class="mt-1 text-sm text-muted-foreground">
		Selection {formatTime(trimStart)} – {formatTime(trimEnd)} of {formatTime(duration)}
	</p>

	<br />
	<div class="mx-auto flex w-full max-w-xl flex-col gap-4 text-left">
		<div class="flex flex-col gap-2">
			<Label>Trim start ({formatTime(trimStart)})</Label>
			<Slider type="single" bind:value={trimStart} min={0} max={duration || 1} step={0.01} />
		</div>

		<div class="flex flex-col gap-2">
			<Label>Trim end ({formatTime(trimEnd)})</Label>
			<Slider type="single" bind:value={trimEnd} min={0} max={duration || 1} step={0.01} />
		</div>

		<div class="flex flex-col gap-2">
			<Label for="volume">Volume ({volume}%)</Label>
			<Slider type="single" id="volume" bind:value={volume} min={0} max={200} step={1} />
		</div>

		<div class="grid grid-cols-2 gap-3">
			<div class="flex flex-col gap-1.5">
				<Label for="fade-in">Fade in (sec)</Label>
				<Input id="fade-in" type="number" min="0" step="0.05" bind:value={fadeIn} />
			</div>
			<div class="flex flex-col gap-1.5">
				<Label for="fade-out">Fade out (sec)</Label>
				<Input id="fade-out" type="number" min="0" step="0.05" bind:value={fadeOut} />
			</div>
		</div>
	</div>

	<br />
	<Button disabled={working || !channels.length} onclick={exportAudio}>
		{working ? 'Exporting…' : 'Apply and preview WAV'}
	</Button>
{/if}

{#if resultURL}
	<br />
	<audio class="m-auto w-full max-w-xl" controls src={resultURL}></audio>
	<br />
	<SaveButton dataURL={resultURL} filename={resultName} thing="WAV" />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
