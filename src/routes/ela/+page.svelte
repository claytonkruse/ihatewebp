<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { elaDiff } from '$lib/tools/image-ops';

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let quality = $state(0.75);
	let scale = $state(15);

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				out = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
		})();
	});

	$effect(() => {
		(async () => {
			if (!src) {
				out = '';
				return;
			}
			const q = Math.min(1, Math.max(0.05, Number(quality) || 0.75));
			const s = Math.max(1, Number(scale) || 15);
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			const original = ctx.getImageData(0, 0, canvas.width, canvas.height);
			const jpeg = canvas.toDataURL('image/jpeg', q);
			const resavedImg = await ImageUtils.loadURL(jpeg);
			const tmp = document.createElement('canvas');
			tmp.width = canvas.width;
			tmp.height = canvas.height;
			const tctx = tmp.getContext('2d')!;
			tctx.drawImage(resavedImg, 0, 0);
			const resaved = tctx.getImageData(0, 0, tmp.width, tmp.height);
			const diff = elaDiff(original.data, resaved.data, s);
			original.data.set(diff);
			ctx.putImageData(original, 0, 0);
			out = canvas.toDataURL('image/png');
			resavedImg.remove();
			tmp.remove();
			canvas.remove();
		})();
	});
</script>

<svelte:head>
	<title>Error Level Analysis - iHATEWebP</title>
	<meta
		name="description"
		content="Re-save a JPEG at a known quality and highlight areas that change differently to spot likely edits."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Error Level Analysis</h1>
	<p class:hidden={files?.length}>
		Highlight regions that recompress differently — a common clue that an image was edited.
	</p>
</hgroup>

<br />
<FileSelector accept="image/*" preview bind:files>
	{#if out}
		<br />
		<ImagePreview src={out} />
	{/if}
</FileSelector>

{#if src}
	<br />
	<div class="mx-auto grid max-w-md gap-2 text-left">
		<label class="text-sm"
			>Resave quality (0–1)
			<Input type="number" min="0.05" max="1" step="0.05" bind:value={quality} />
		</label>
		<label class="text-sm"
			>Highlight scale
			<Input type="number" min="1" max="50" bind:value={scale} />
		</label>
	</div>

	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton dataURL={out} filename={'ela_' + files![0].name.replace(/\.[^.]+$/, '') + '.png'} />
{/if}
