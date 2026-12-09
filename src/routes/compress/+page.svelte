<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { ImageUtils } from '$lib/imageUtils';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import ResolutionSelector from '$lib/components/ResolutionSelector.svelte';
	import { IMAGE_PLATFORMS, type ImagePlatform } from '$lib/imagePlatforms';
	import { dataUrlBytes, fitUnderSize } from '$lib/imageCompress';

	let files: FileList | undefined = $state();
	let src = $state('');
	let oldRes = $state(0);
	let newRes = $state(1080); // This should be overridden by the file's original resolution.
	let fileSize = $derived(getDataURLFileSize(src));
	let newFmt = $state('JPEG');
	// With a platform chosen, the resolution and quality are picked to fit under its size limit.
	let platform: ImagePlatform | undefined = $state();
	let fitNote = $state('');
	let fitRun = 0;
	$effect(() => {
		(async () => {
			const dataURL = await ImageUtils.readDataURL(files![0]);
			// src = dataURL;
			const img = await ImageUtils.loadURL(dataURL);
			oldRes = img.height;
			newRes = img.height;
			img.remove();
		})();
	});
	$effect(() => {
		const file = files![0];
		const fmt = newFmt.toLowerCase();
		const target = platform;
		const run = ++fitRun;
		(async () => {
			if (!target) {
				fitNote = '';
				src = await ImageUtils.scaleV(file, newRes, undefined, fmt);
				return;
			}
			fitNote = 'Fitting…';
			const result = await fitUnderSize({
				maxBytes: target.maxMB * 1024 * 1024,
				startHeight: oldRes || newRes,
				lossy: fmt !== 'png',
				size: async (height, quality) =>
					dataUrlBytes(await ImageUtils.scaleV(file, height, undefined, fmt, quality))
			});
			if (run !== fitRun) return;
			const out = await ImageUtils.scaleV(file, result.height, undefined, fmt, result.quality);
			if (run !== fitRun) return;
			src = out;
			const quality = fmt === 'png' ? '' : ` at ${Math.round(result.quality * 100)}% quality`;
			fitNote = result.fits
				? `Fits under ${target.maxMB} MB: ${result.height}p${quality}`
				: `Could not get under ${target.maxMB} MB. Smallest result: ${result.height}p${quality}`;
		})();
	});

	function getDataURLFileSize(dataURL: string): string {
		if (!dataURL) return '0 KB';
		const base64str = dataURL.split(',')[1];
		const imageFile = atob(base64str);
		// const imageFile = Buffer.from(base64str, 'base64');

		const bytes = imageFile.length;
		const KB = bytes / 1024;

		if (KB < 1024) {
			return Math.ceil(KB) + ' KB';
		} else {
			const MB = KB / 1024;
			return (MB + 0.05).toFixed(1) + ' MB';
		}
	}

	function P(fmt: string) {
		return {
			variant: (fmt === newFmt ? 'default' : 'outline') as 'default' | 'outline',
			onclick: () => (newFmt = fmt)
		};
	}
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'Will compressing shrink quality?',
			a: 'You choose format and resolution (or a platform size preset). Fitting under a limit may reduce dimensions or JPEG/WebP quality.'
		},
		{
			q: 'Do you upload images to compress them?',
			a: 'No. Compression runs in your browser. Files never leave your device.'
		},
	];
</script>

<svelte:head>
	<title>Compress Image - iHATEWebP</title>
	<meta
		name="description"
		content="Compress images in your browser for free. Shrink file size with live readout — no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Compress Image</h1>
	<p>Is your picture too large to send? Compress it quickly without uploading.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files>
	{#if files?.length}
		<br />
		<ImagePreview {src} before={files?.[0]} />
	{/if}
</FileSelector>

{#if files?.length}
	<br />
	<h2 class="font-bold">New File Type</h2>
	<div class="flex justify-center gap-1">
		<Button {...P('PNG')}>PNG</Button>
		<Button {...P('JPEG')}>JPEG</Button>
		<Button {...P('WebP')}>WebP</Button>
		<Button {...P('AVIF')}>AVIF</Button>
	</div>

	<!-- <br />
	<h2 class="font-bold">Max File Size</h2>
	<div class="flex gap-1">
		<Button>2 MB</Button>
		<Button>4 MB</Button>
		<Button>5 MB</Button>
		<Button>10 MB</Button>
		<Button>50 MB</Button>
		<Button>100 MB</Button>
	</div>
	<Input type="number" /> -->

	<!-- Disable quality buttons based on Max File Size -->
	<br />
	<h2 class="font-bold">Platform preset</h2>
	<div class="mx-auto flex max-w-xl flex-wrap justify-center gap-1">
		<Button
			size="sm"
			variant={platform ? 'outline' : 'default'}
			onclick={() => (platform = undefined)}>Custom</Button
		>
		{#each IMAGE_PLATFORMS as p (p.id)}
			<Button
				size="sm"
				variant={platform?.id === p.id ? 'default' : 'outline'}
				onclick={() => (platform = p)}
			>
				{p.label}
			</Button>
		{/each}
	</div>
	{#if platform}
		<p class="mt-1 text-sm text-muted-foreground">
			Limit: about {platform.maxMB} MB{platform.note ? `. ${platform.note}` : ''}. Limits are
			approximate.
		</p>
		<p class="mt-1 text-sm" role="status">{fitNote}</p>
	{:else}
		<br />
		<hgroup>
			<h2 class="font-bold">Vertical Resolution</h2>
			<p><small>Originally {oldRes}</small></p>
		</hgroup>
		<ResolutionSelector maxShown={oldRes} bind:value={newRes} />
	{/if}

	<br />
	<h2 class="font-bold">New File Size</h2>
	<p>{fileSize}</p>

	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton
		dataURL={src}
		filename={fileSize.replaceAll(' ', '') +
			'_compress_' +
			files![0].name.split('.')[0] +
			'.' +
			newFmt.toLowerCase()}
		thing={newFmt}
	/>
{/if}

<ToolFaq items={faqItems} />
