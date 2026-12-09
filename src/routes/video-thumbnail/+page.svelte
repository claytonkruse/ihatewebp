<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let sourceURL = $state('');
	let duration = $state(0);
	let time = $state(0);
	let videoEl: HTMLVideoElement | undefined = $state();
	let thumb = $state('');
	let error = $state('');

	$effect(() => {
		const file = files?.[0];
		if (!file) {
			sourceURL = '';
			return;
		}
		const url = URL.createObjectURL(file);
		sourceURL = url;
		thumb = '';
		error = '';
		return () => URL.revokeObjectURL(url);
	});

	function onLoadedMetadata(e: Event) {
		const video = e.currentTarget as HTMLVideoElement;
		duration = Number.isFinite(video.duration) ? video.duration : 0;
		time = 0;
	}

	async function seekTo() {
		if (!videoEl) return;
		const t = Math.max(0, Math.min(duration || videoEl.duration || 0, Number(time) || 0));
		time = t;
		videoEl.currentTime = t;
		await new Promise<void>((res) => {
			const onSeeked = () => {
				videoEl!.removeEventListener('seeked', onSeeked);
				res();
			};
			videoEl!.addEventListener('seeked', onSeeked);
		});
	}

	async function capture() {
		error = '';
		try {
			await seekTo();
			if (!videoEl) return;
			const canvas = document.createElement('canvas');
			canvas.width = videoEl.videoWidth;
			canvas.height = videoEl.videoHeight;
			canvas.getContext('2d')!.drawImage(videoEl, 0, 0);
			thumb = canvas.toDataURL('image/png');
		} catch {
			error = 'Could not capture that frame.';
		}
	}
</script>

<svelte:head>
	<title>Video Thumbnail - iHATEWebP</title>
	<meta name="description" content="Scrub to a time in a video and save that frame as a PNG." />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video Thumbnail</h1>
	<p class:hidden={files?.length}>Pick a timestamp and capture a still PNG.</p>
</hgroup>

<br />
<FileSelector accept="video/*" bind:files />

{#if sourceURL}
	<br />
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		bind:this={videoEl}
		src={sourceURL}
		controls
		class="m-auto max-h-64"
		onloadedmetadata={onLoadedMetadata}
	></video>

	<br />
	<label class="inline-flex items-center gap-2 text-sm">
		Time (s)
		<Input type="number" min="0" step="0.1" bind:value={time} class="w-28" />
		{#if duration}
			<span class="text-muted-foreground">/ {duration.toFixed(2)}</span>
		{/if}
	</label>

	<br />
	<br />
	<div class="flex justify-center gap-1">
		<Button variant="outline" onclick={seekTo}>Scrub</Button>
		<Button onclick={capture}>Capture PNG</Button>
	</div>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if thumb}
	<br />
	<img src={thumb} alt="Captured frame" class="m-auto max-h-64" />
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() =>
			ImageUtils.save(
				thumb,
				(files?.[0]?.name.replace(/\.[^.]+$/, '') || 'video') + `_t${time}.png`
			)}
	>
		<Save /> Save PNG
	</Button>
{/if}
