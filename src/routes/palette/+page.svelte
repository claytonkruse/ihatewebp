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
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'How are colors chosen?',
			a: 'Dominant colors are sampled from the image so you can copy hex values for design work.'
		},
		{
			q: 'Is palette extraction private?',
			a: 'Yes. Analysis stays in your browser. Nothing is uploaded.'
		},
	];
</script>

<svelte:head>
	<title>Extract Color Palette - iHATEWebP</title>
	<meta
		name="description"
		content="Extract the main colors from an image in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Extract Color Palette</h1>
	<p>List the main colors in an image and copy their hex values — no upload needed.</p>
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

<ToolSeoExtras category="edit" currentHref="/palette/" {faqs} />
