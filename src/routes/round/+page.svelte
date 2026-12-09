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
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'What shapes can I make?',
			a: 'Rounded corners with a radius slider, or a hard squircle or circle crop. Output is PNG with transparency.'
		},
		{
			q: 'Do you upload my image?',
			a: 'No. Rounding runs in your browser.'
		},
	];
</script>

<svelte:head>
	<title>Round Image Corners - iHATEWebP</title>
	<meta
		name="description"
		content="Round image corners or crop to a squircle or circle in your browser. Free, private, no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Round Image Corners</h1>
	<p>Round corners or crop to a squircle or circle. The result is a PNG with transparent corners.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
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

<ToolFaq items={faqItems} />
