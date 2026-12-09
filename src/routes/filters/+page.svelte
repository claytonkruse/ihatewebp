<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import {
		applyGrayscale,
		applySepia,
		BLUR_KERNEL,
		convolve,
		SHARPEN_KERNEL
	} from '$lib/tools/image-ops';

	type Filter = 'none' | 'grayscale' | 'sepia' | 'blur' | 'sharpen';

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let filter: Filter = $state('none');

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				out = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			filter = 'none';
		})();
	});

	$effect(() => {
		(async () => {
			if (!src) {
				out = '';
				return;
			}
			const active = filter;
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			if (active === 'grayscale') applyGrayscale(imageData.data);
			else if (active === 'sepia') applySepia(imageData.data);
			else if (active === 'blur' || active === 'sharpen') {
				const dst = new Uint8ClampedArray(imageData.data.length);
				convolve(
					imageData.data,
					dst,
					canvas.width,
					canvas.height,
					active === 'blur' ? BLUR_KERNEL : SHARPEN_KERNEL
				);
				imageData.data.set(dst);
			}
			ctx.putImageData(imageData, 0, 0);
			out = canvas.toDataURL('image/png');
			canvas.remove();
		})();
	});
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'Which filters are included?',
			a: 'Grayscale, sepia, blur, and sharpen, plus the original for comparison.'
		},
		{
			q: 'Are filtered images uploaded?',
			a: 'No. Filters apply locally in your browser.'
		},
	];
</script>

<svelte:head>
	<title>Image Filters - iHATEWebP</title>
	<meta
		name="description"
		content="Apply grayscale, sepia, blur, or sharpen in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Image Filters</h1>
	<p>Try grayscale, sepia, blur, or sharpen without uploading your image.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files>
	{#if out}
		<br />
		<ImagePreview src={out} before={files?.[0]} />
	{/if}
</FileSelector>

{#if src}
	<br />
	<div class="flex flex-wrap justify-center gap-1">
		{#each [
			['none', 'Original'],
			['grayscale', 'Grayscale'],
			['sepia', 'Sepia'],
			['blur', 'Blur'],
			['sharpen', 'Sharpen']
		] as [id, label] (id)}
			<Button
				variant={filter === id ? 'default' : 'outline'}
				onclick={() => (filter = id as Filter)}>{label}</Button
			>
		{/each}
	</div>

	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton
		dataURL={out}
		filename={'filter_' + filter + '_' + files![0].name.replace(/\.[^.]+$/, '') + '.png'}
	/>
{/if}

<ToolFaq items={faqItems} />
