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
	let working = $state(false);
	let error = $state('');
	let result: { url: string; name: string } | undefined = $state();
	let format: 'png' | 'jpeg' = $state('png');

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
		return () => URL.revokeObjectURL(url);
	});

	function onmeta() {
		if (!videoEl) return;
		duration = videoEl.duration || 0;
		time = Math.min(time, duration);
	}

	async function grab() {
		const file = files?.[0];
		if (!file || !videoEl) return;
		working = true;
		error = '';
		result = undefined;
		try {
			videoEl.currentTime = Math.min(Math.max(0, time), duration || 0);
			await new Promise<void>((resolve, reject) => {
				const onSeeked = () => {
					videoEl!.removeEventListener('seeked', onSeeked);
					resolve();
				};
				videoEl!.addEventListener('seeked', onSeeked);
				videoEl!.addEventListener(
					'error',
					() => {
						videoEl!.removeEventListener('seeked', onSeeked);
						reject(new Error('Could not seek in that video.'));
					},
					{ once: true }
				);
			});
			const canvas = document.createElement('canvas');
			canvas.width = videoEl.videoWidth;
			canvas.height = videoEl.videoHeight;
			const ctx = canvas.getContext('2d')!;
			ctx.drawImage(videoEl, 0, 0);
			const mime = format === 'png' ? 'image/png' : 'image/jpeg';
			const dataURL = canvas.toDataURL(mime, 0.92);
			const name =
				file.name.replace(/\.[^.]+$/, '') +
				`_t${time.toFixed(1).replace('.', '_')}s.` +
				(format === 'png' ? 'png' : 'jpg');
			result = { url: dataURL, name };
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not grab that frame.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Video Thumbnail Grabber - iHATEWebP</title>
	<meta
		name="description"
		content="Save any frame of a video as a PNG or JPEG. Free and private."
	/>
	<meta name="keywords" content="video thumbnail,grab frame,video screenshot,save video frame" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Video Thumbnail Grabber</h1>
	<p class:hidden={files?.length}>Save a single frame from a video as an image. Nothing is uploaded.</p>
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
		onloadedmetadata={onmeta}
	></video>

	<br />
	<div class="mx-auto grid max-w-sm gap-3 text-left">
		<label>
			<span class="font-bold">Time (s)</span>
			<Input type="number" min="0" max={duration || 0} step="0.1" bind:value={time} />
		</label>
	</div>

	<br />
	<h2 class="font-bold">Format</h2>
	<div class="flex justify-center gap-1">
		<Button variant={format === 'png' ? 'default' : 'outline'} onclick={() => (format = 'png')}
			>PNG</Button
		>
		<Button variant={format === 'jpeg' ? 'default' : 'outline'} onclick={() => (format = 'jpeg')}
			>JPEG</Button
		>
	</div>

	<br />
	<Button disabled={working} onclick={grab}>{working ? 'Grabbing...' : 'Grab Frame'}</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if result}
	<br />
	<h2 class="font-bold">Result</h2>
	<img src={result.url} alt="Thumbnail" class="m-auto max-h-64" />
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(result!.url, result!.name)}
	>
		<Save /> Save Image
	</Button>
{/if}
