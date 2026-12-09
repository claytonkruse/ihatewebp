<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import { ImageUtils } from '$lib/imageUtils';
	import { extractPalette, type PaletteColor } from '$lib/tools/image-ops';
	import { Button } from '$lib/components/ui/button';

	let files: FileList | undefined = $state();
	let src = $state('');
	let colors: PaletteColor[] = $state([]);
	let copied = $state('');

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				colors = [];
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			colors = extractPalette(imageData.data, 8);
			canvas.remove();
		})();
	});

	async function copyHex(hex: string) {
		await navigator.clipboard.writeText(hex);
		copied = hex;
	}
</script>

<svelte:head>
	<title>Color Palette Extractor - iHATEWebP</title>
	<meta
		name="description"
		content="List the main colors in an image. Free, private, and in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Color Palette Extractor</h1>
	<p class:hidden={files?.length}>Pull the main colors out of an image.</p>
</hgroup>

<br />
<FileSelector accept="image/*" preview bind:files>
	{#if src}
		<br />
		<ImagePreview {src} />
	{/if}
</FileSelector>

{#if colors.length}
	<br />
	<ul class="mx-auto flex max-w-2xl flex-wrap justify-center gap-3">
		{#each colors as c (c.hex)}
			<li class="w-28 text-center">
				<button
					type="button"
					class="mx-auto mb-1 block h-16 w-16 rounded border"
					style:background={c.hex}
					aria-label={`Copy ${c.hex}`}
					onclick={() => copyHex(c.hex)}
				></button>
				<code class="text-sm">{c.hex}</code>
			</li>
		{/each}
	</ul>
	{#if copied}
		<p class="mt-2 text-sm text-muted-foreground">Copied {copied}</p>
	{/if}
	<br />
	<Button
		onclick={() => navigator.clipboard.writeText(colors.map((c) => c.hex).join('\n'))}
	>
		Copy all hex values
	</Button>
{/if}
