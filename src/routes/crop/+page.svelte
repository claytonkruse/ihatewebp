<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { normalizeCrop } from '$lib/tools/image-ops';

	const RATIOS: { label: string; value: number | null }[] = [
		{ label: 'Free', value: null },
		{ label: '1:1', value: 1 },
		{ label: '16:9', value: 16 / 9 },
		{ label: '4:3', value: 4 / 3 },
		{ label: '9:16', value: 9 / 16 }
	];

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let imgW = $state(0);
	let imgH = $state(0);
	let x = $state(0);
	let y = $state(0);
	let width = $state(100);
	let height = $state(100);
	let ratio = $state<number | null>(null);

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				out = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			const img = await ImageUtils.loadURL(src);
			imgW = img.width;
			imgH = img.height;
			x = 0;
			y = 0;
			width = img.width;
			height = img.height;
			img.remove();
			out = '';
		})();
	});

	function applyRatio(value: number | null) {
		ratio = value;
		if (value == null || !imgW) return;
		width = imgW;
		height = Math.round(width / value);
		if (height > imgH) {
			height = imgH;
			width = Math.round(height * value);
		}
		x = Math.round((imgW - width) / 2);
		y = Math.round((imgH - height) / 2);
	}

	async function crop() {
		const rect = normalizeCrop({ x, y, width, height }, imgW, imgH);
		x = rect.x;
		y = rect.y;
		width = rect.width;
		height = rect.height;
		out = await ImageUtils.crop(src, rect.x, rect.y, rect.width, rect.height);
	}
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'Can I lock the crop aspect ratio?',
			a: 'Yes. Choose free-form or common ratios like 1:1, 16:9, 4:3, and 9:16.'
		},
		{
			q: 'Is cropping private?',
			a: 'Yes. Cropping happens in your browser. Nothing is uploaded.'
		},
	];
</script>

<svelte:head>
	<title>Crop Image - iHATEWebP</title>
	<meta
		name="description"
		content="Crop an image free-form or to a fixed ratio in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Crop Image</h1>
	<p>Crop free-form or lock to a common aspect ratio — all on your device.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files>
	{#if src}
		<figure>
			<ImagePreview {src} />
			<figcaption>{files![0].name} ({imgW}×{imgH})</figcaption>
		</figure>
	{/if}
</FileSelector>

{#if src}
	<br />
	<h2 class="font-bold">Aspect Ratio</h2>
	<div class="flex flex-wrap justify-center gap-1">
		{#each RATIOS as r (r.label)}
			<Button variant={ratio === r.value ? 'default' : 'outline'} onclick={() => applyRatio(r.value)}>
				{r.label}
			</Button>
		{/each}
	</div>

	<br />
	<h2 class="font-bold">Crop Box</h2>
	<div class="mx-auto grid max-w-md grid-cols-2 gap-2 text-left">
		<label class="text-sm">X <Input type="number" bind:value={x} /></label>
		<label class="text-sm">Y <Input type="number" bind:value={y} /></label>
		<label class="text-sm">Width <Input type="number" bind:value={width} /></label>
		<label class="text-sm">Height <Input type="number" bind:value={height} /></label>
	</div>

	<br />
	<Button onclick={crop}>Crop</Button>
{/if}

{#if out}
	<br />
	<ImagePreview src={out} />
	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton dataURL={out} filename={'crop_' + files![0].name.replace(/\.[^.]+$/, '') + '.png'} />
{/if}

<ToolSeoExtras category="edit" currentHref="/crop/" {faqs} />
