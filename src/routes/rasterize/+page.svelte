<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import ResolutionSelector from '$lib/components/ResolutionSelector.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import { ImageUtils } from '$lib/imageUtils';

	let files: FileList | undefined = $state();
	let bgColor = $state('#00000000');
	let vRes = $state(1080);
	let squircle = $state(false);
	let src = $state('');
	$effect(() => {
		(async () => {
			if (!files?.[0]) {
				src = '';
				return;
			}
			src = squircle
				? await ImageUtils.rasterizeSquircle(files[0], vRes, bgColor)
				: await ImageUtils.scaleV(files[0], vRes, bgColor);
		})();
	});

	function P(bg: string) {
		return {
			variant: (bgColor === bg ? 'default' : 'outline') as 'default' | 'outline',
			onclick: () => {
				bgColor = bg;
			}
		};
	}
</script>

<svelte:head>
	<title>Rasterize Vector Graphic (SVG to PNG) - iHATEWebP</title>
	<meta
		name="description"
		content="Turn an SVG into a PNG at any resolution in your browser. Free, private, and no uploads."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Rasterize Vector Graphic</h1>
	<p class:hidden={files?.length}>Convert SVG files into PNG files of any size that you need.</p>
</hgroup>

<br />
<FileSelector accept=".svg" bind:files>
	{#if files?.length}
		<br />
		<ImagePreview {src} />

		<h2 class="font-bold">{files[0].name}</h2>
	{/if}
</FileSelector>

{#if files?.length}
	<br />
	<h2 class="font-bold">Vertical Resolution</h2>
	<ResolutionSelector bind:value={vRes} />

	<br />
	<h2 class="font-bold">Background Color</h2>
	<div class="flex justify-center gap-1">
		<Button {...P('#00000000')}>Transparent</Button>
		<Button {...P('#FFF')}>White</Button>
		<Button {...P('#000')}>Black</Button>
	</div>

	<br />
	<label class="inline-flex items-center gap-2">
		<input type="checkbox" bind:checked={squircle} />
		Clip to squircle
	</label>

	<br />
	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton
		thing="as PNG"
		dataURL={src}
		filename={vRes +
			(squircle ? '_squircle_' : '_rasterized_') +
			files![0].name.split('.')[0] +
			'.png'}
	/>
{/if}
