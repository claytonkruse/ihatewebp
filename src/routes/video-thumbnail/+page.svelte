<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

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

	const faqItems = [
		{ q: 'What image formats can I save?', a: 'PNG or JPEG, chosen before you download.' },
		{
			q: 'Does the video leave my device?',
			a: 'No. The frame is captured locally in your browser.'
		},
		{ q: 'Can I pick any frame?', a: 'Yes. Seek to the time you want, then grab the thumbnail.' }
	];
</script>

<svelte:head>
	<title>Grab a Video Thumbnail - iHATEWebP</title>
	<meta
		name="description"
		content="Save any video frame as a PNG or JPEG in your browser. Free, private, and no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Grab a Video Thumbnail</h1>
	<p class:hidden={files?.length}>
		Scrub to a moment and export a still image for covers, posters, or previews.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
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
	<SaveButton dataURL={result!.url} filename={result!.name} thing="Image" />
{/if}

<ToolFaq items={faqItems} />
