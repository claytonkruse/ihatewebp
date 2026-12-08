<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Slider } from '$lib/components/ui/slider';
	import { ImageUtils, type RoundShape } from '$lib/imageUtils';

	let files: FileList | undefined = $state();
	let originalSrc = $state('');
	let src = $state('');
	let shape: RoundShape = $state('rounded');
	let cornerPercent = $state(20);

	$effect(() => {
		(async () => {
			src = originalSrc ? await ImageUtils.round(originalSrc, shape, cornerPercent / 100) : '';
		})();
	});

	async function onchange() {
		if (!files) return;
		originalSrc = await ImageUtils.readDataURL(files[0]);
	}

	function P(s: RoundShape) {
		return {
			variant: (s === shape ? 'default' : 'outline') as 'default' | 'outline',
			onclick: () => (shape = s)
		};
	}
</script>

<svelte:head>
	<title>Round Image Corners - iHATEWebP</title>
	<meta
		name="description"
		content="Round the corners of an image, or crop it into a squircle or circle. Free, and everything runs in your browser."
	/>
	<meta name="keywords" content="round image,rounded corners,circle crop,squircle,image rounder" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Image Rounder</h1>
	<p class:hidden={files?.length}>
		Round the corners of an image, or crop it to a squircle or circle. The result is a PNG with
		transparent corners.
	</p>
</hgroup>

<br />
<FileSelector accept="image/*" preview bind:files {onchange}>
	{#if files?.length}
		<br />
		<ImagePreview {src}></ImagePreview>
	{/if}
</FileSelector>

{#if files?.length}
	<br />
	<h2 class="font-bold">Shape</h2>
	<div class="flex justify-center gap-1">
		<Button {...P('rounded')}>Rounded Corners</Button>
		<Button {...P('squircle')}>Squircle</Button>
		<Button {...P('circle')}>Circle</Button>
	</div>

	{#if shape === 'rounded'}
		<br />
		<h2 class="font-bold">Corner Radius</h2>
		<div class="m-auto max-w-sm">
			<Slider type="single" bind:value={cornerPercent} min={0} max={50} step={1} />
			<p>{cornerPercent}% of the shorter side</p>
		</div>
	{/if}

	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton
		dataURL={src}
		filename={'rounded_' + files[0].name.split('.')[0] + '.png'}
		thing="PNG"
	/>
{/if}
