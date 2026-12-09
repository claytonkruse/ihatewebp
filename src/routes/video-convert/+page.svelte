<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { formatMegabytes } from '$lib/video/bitrate';
	import { encodeVideo } from '$lib/video/encode';
	import { canRecordMp4 } from '$lib/video/mime';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let target: 'mp4' | 'webm' = $state('mp4');
	let working = $state(false);
	let progress = $state(0);
	let error = $state('');
	let result: { url: string; name: string; size: number } | undefined = $state();
	let mp4Ok = $state(false);

	$effect(() => {
		mp4Ok = canRecordMp4();
		if (!mp4Ok) target = 'webm';
	});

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
				{
					bitrate: 4_000_000,
					preferMp4: target === 'mp4'
				},
				(fraction) => (progress = fraction)
			);
			if (target === 'mp4' && extension !== 'mp4') {
				error =
					'This browser recorded WebM instead of MP4. Try Chrome/Edge, or pick WebM as the target.';
			}
			const name = file.name.replace(/\.[^.]+$/, '') + '.' + extension;
			result = { url: URL.createObjectURL(blob), name, size: blob.size };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not convert that video.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'Which inputs are supported?',
			a: 'Formats your browser can decode (MOV, MKV, WebM, MP4, and similar).'
		},
		{ q: 'What can I export?', a: 'MP4 or WebM, re-encoded on your device.' },
		{ q: 'Is conversion private?', a: 'Yes. Nothing is uploaded to a server.' }
	];
</script>

<svelte:head>
	<title>Convert Video Format - iHATEWebP</title>
	<meta
		name="description"
		content="Convert MOV, MKV, and other playable videos to MP4 or WebM in your browser. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Convert Video Format</h1>
	<p class:hidden={files?.length}>
		Change a browser-playable video into MP4 or WebM without sending it anywhere.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="video/*,.mov,.mkv,.avi,.m4v" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={sourceURL} controls class="m-auto max-h-64"></video>

	<br />
	<h2 class="font-bold">Target format</h2>
	<div class="flex justify-center gap-1">
		<Button
			variant={target === 'mp4' ? 'default' : 'outline'}
			disabled={!mp4Ok}
			onclick={() => (target = 'mp4')}
		>
			MP4{mp4Ok ? '' : ' (unsupported)'}
		</Button>
		<Button variant={target === 'webm' ? 'default' : 'outline'} onclick={() => (target = 'webm')}
			>WebM</Button
		>
	</div>

	<br />
	<Button disabled={working} onclick={convert}>{working ? 'Converting...' : 'Convert Video'}</Button
	>
	{#if working}
		<p class="mt-2 text-sm">Keep this tab visible while it re-encodes in real time.</p>
		<Progress value={progress} max={1} />
	{/if}
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	<h2 class="font-bold">Result</h2>
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={result.url} controls class="m-auto max-h-64"></video>
	<p>{formatMegabytes(files![0].size)} &rarr; {formatMegabytes(result.size)}</p>
	<br />
	<SaveButton dataURL={result!.url} filename={result!.name} thing="Video" />
{/if}

<ToolFaq items={faqItems} />
