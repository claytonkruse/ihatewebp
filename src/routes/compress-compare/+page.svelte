<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import { ImageUtils } from '$lib/imageUtils';

	const QUALITIES = [0.3, 0.5, 0.7, 0.9];

	let files: FileList | undefined = $state();
	let src = $state('');
	let variants: { quality: number; dataURL: string; size: string }[] = $state([]);

	function formatSize(dataURL: string): string {
		const bytes = Math.ceil(((dataURL.split(',')[1] ?? '').length * 3) / 4);
		if (bytes < 1024) return bytes + ' B';
		if (bytes < 1024 * 1024) return Math.ceil(bytes / 1024) + ' KB';
		return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
	}

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				variants = [];
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			variants = QUALITIES.map((quality) => {
				const dataURL = canvas.toDataURL('image/jpeg', quality);
				return { quality, dataURL, size: formatSize(dataURL) };
			});
			canvas.remove();
		})();
	});
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'What qualities are compared?',
			a: 'The same image is encoded as JPEG at several quality levels so you can compare size and look.'
		},
		{
			q: 'Is comparison private?',
			a: 'Yes. Encoding runs in your browser. Nothing is uploaded.'
		},
	];
</script>

<svelte:head>
	<title>Compare Image Compression - iHATEWebP</title>
	<meta
		name="description"
		content="Compare JPEG qualities and file sizes side by side in your browser. Free and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Compare Image Compression</h1>
	<p>See one image at several JPEG quality levels with file sizes next to each other.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files />

{#if variants.length}
	<br />
	<div class="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2">
		{#each variants as v (v.quality)}
			<figure class="text-center">
				<ImagePreview src={v.dataURL} />
				<figcaption class="mt-2 font-bold">
					JPEG q={v.quality} · {v.size}
				</figcaption>
			</figure>
			<div class="text-center">
				<SaveButton
					dataURL={v.dataURL}
					thing={`q${v.quality}`}
					filename={`compare_q${v.quality}_` + files![0].name.replace(/\.[^.]+$/, '') + '.jpg'}
				/>
			</div>
		{/each}
	</div>
{/if}

<ToolSeoExtras category="edit" currentHref="/compress-compare/" {faqs} />
