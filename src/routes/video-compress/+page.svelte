<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Progress } from '$lib/components/ui/progress';
	import { bitrateForTargetSize, formatMegabytes, megabytesToBytes } from '$lib/video/bitrate';
	import { canRecordMp4 } from '$lib/video/mime';
	import { PLATFORM_PRESETS, type PlatformPreset } from '$lib/video/platforms';
	import { encodeVideo } from '$lib/video/encode';
	import type { Preset } from './encode';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const QUALITY: Preset[] = [
		{ label: 'Small', height: 480, bitrate: 1_000_000 },
		{ label: 'Balanced', height: 720, bitrate: 2_500_000 },
		{ label: 'High', height: 1080, bitrate: 5_000_000 }
	];

	let files: FileList | undefined = $state();
	let mode: 'quality' | 'size' = $state('quality');
	let preset: Preset = $state(QUALITY[1]);
	let targetMB = $state(25);
	let platformId = $state('');
	let preferMp4 = $state(true);
	let sourceURL = $state('');
	let duration = $state(0);
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();
	let mp4Ok = $state(false);

	$effect(() => {
		mp4Ok = canRecordMp4();
	});

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			duration = 0;
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		result = undefined;
		error = '';
		const video = document.createElement('video');
		video.preload = 'metadata';
		video.src = url;
		video.addEventListener('loadedmetadata', () => {
			duration = video.duration || 0;
		});
		return () => URL.revokeObjectURL(url);
	});

	function applyPlatform(p: PlatformPreset) {
		platformId = p.id;
		targetMB = p.maxMB;
		mode = 'size';
	}

	async function compress() {
		const file = files?.[0];
		if (!file) return;

		working = true;
		error = '';
		progress = 0;
		result = undefined;
		try {
			const bitrate =
				mode === 'size'
					? bitrateForTargetSize(megabytesToBytes(targetMB), duration || 1)
					: preset.bitrate;
			const { blob, extension } = await encodeVideo(
				file,
				{
					bitrate,
					maxHeight: mode === 'quality' ? preset.height : undefined,
					preferMp4
				},
				(fraction) => {
					progress = fraction;
				}
			);
			const name = file.name.replace(/\.[^.]+$/, '') + '_compressed.' + extension;
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not compress that video.';
		} finally {
			working = false;
		}
	}

	const estimatedBitrate = $derived(
		duration > 0 ? bitrateForTargetSize(megabytesToBytes(targetMB), duration) : 0
	);

	const faqItems = [
		{
			q: 'Does compression upload my video?',
			a: 'No. Re-encoding happens on your device in real time.'
		},
		{
			q: 'Can I hit a platform size limit?',
			a: 'Yes. Pick a platform preset or enter a target size before compressing.'
		},
		{
			q: 'Which output formats are used?',
			a: 'MP4 when the browser can record it; otherwise WebM.'
		}
	];
</script>

<svelte:head>
	<title>Compress a Video - iHATEWebP</title>
	<meta
		name="description"
		content="Shrink a video by lowering resolution and bitrate, or target Discord and WhatsApp limits. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Compress a Video</h1>
	<p class:hidden={files?.length}>
		Make a video smaller with quality presets or a target file size for common upload limits.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -- the video is the user's own file, so there are no caption tracks -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>
	{#if duration}
		<p class="mt-1 text-sm text-muted-foreground">{duration.toFixed(1)}s</p>
	{/if}

	<br />
	<h2 class="font-bold">Mode</h2>
	<div class="flex justify-center gap-1">
		<Button variant={mode === 'quality' ? 'default' : 'outline'} onclick={() => (mode = 'quality')}
			>Quality</Button
		>
		<Button variant={mode === 'size' ? 'default' : 'outline'} onclick={() => (mode = 'size')}
			>Target size</Button
		>
	</div>

	{#if mode === 'quality'}
		<br />
		<h2 class="font-bold">Quality</h2>
		<div class="flex justify-center gap-1">
			{#each QUALITY as p (p.label)}
				<Button variant={p === preset ? 'default' : 'outline'} onclick={() => (preset = p)}>
					{p.label}
				</Button>
			{/each}
		</div>
		<p class="mt-1 text-sm text-muted-foreground">
			Up to {preset.height}p at {preset.bitrate / 1_000_000} Mbps
		</p>
	{:else}
		<br />
		<h2 class="font-bold">Platform preset</h2>
		<div class="mx-auto flex max-w-xl flex-wrap justify-center gap-1">
			{#each PLATFORM_PRESETS as p (p.id)}
				<Button
					size="sm"
					variant={platformId === p.id ? 'default' : 'outline'}
					onclick={() => applyPlatform(p)}
				>
					{p.label}
				</Button>
			{/each}
		</div>
		{#if platformId}
			{@const selected = PLATFORM_PRESETS.find((p) => p.id === platformId)}
			{#if selected?.note}
				<p class="mt-1 text-sm text-muted-foreground">{selected.note}</p>
			{/if}
		{/if}

		<br />
		<h2 class="font-bold">Target size (MB)</h2>
		<div class="mx-auto flex w-40 items-center justify-center gap-2">
			<Input type="number" min="0.1" step="0.1" bind:value={targetMB} class="text-center" />
		</div>
		{#if duration > 0}
			<p class="mt-1 text-sm text-muted-foreground">
				~{(estimatedBitrate / 1_000_000).toFixed(2)} Mbps video bitrate for {duration.toFixed(1)}s
			</p>
		{/if}
	{/if}

	<br />
	<h2 class="font-bold">Output format</h2>
	<div class="flex justify-center gap-1">
		<Button
			variant={preferMp4 ? 'default' : 'outline'}
			disabled={!mp4Ok}
			onclick={() => (preferMp4 = true)}
		>
			MP4{mp4Ok ? '' : ' (unsupported)'}
		</Button>
		<Button variant={!preferMp4 ? 'default' : 'outline'} onclick={() => (preferMp4 = false)}
			>WebM</Button
		>
	</div>
	<p class="mt-1 text-sm text-muted-foreground">
		MP4 is preferred when the browser can record it; several platforms reject WebM.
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
		<p>{formatMegabytes(files![0].size)} &rarr; {formatMegabytes(result.size)}</p>

		<br />
		<SaveButton dataURL={result!.url} filename={result!.name} thing="Video" />
	{/if}
{/if}

<ToolFaq items={faqItems} />
