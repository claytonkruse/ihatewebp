<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import ResolutionSelector from '$lib/components/ResolutionSelector.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';
	import { ImageUtils } from '$lib/imageUtils';

	const faqs = [
		{
			q: 'Does SVG to PNG upload my file?',
			a: 'No. The SVG is rendered to a canvas in your browser and never leaves your device.'
		},
		{
			q: 'Can I pick the PNG size?',
			a: 'Yes. Set the vertical resolution and optionally clip the result to a squircle.'
		}
	];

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
	<title>SVG to PNG - iHATEWebP</title>
	<meta
		name="description"
		content="Convert SVG to PNG at any resolution in your browser. Free, private, and no uploads."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">SVG to PNG</h1>
	<p class:hidden={files?.length}>
		Rasterize an SVG into a PNG at the size you need — all in your browser.
	</p>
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

<ToolSeoExtras category="convert" currentHref="/rasterize/" {faqs} />
