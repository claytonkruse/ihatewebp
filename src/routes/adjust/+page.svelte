<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { applyAdjustments } from '$lib/tools/image-ops';

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let brightness = $state(0);
	let contrast = $state(0);
	let saturation = $state(0);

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
			const b = brightness;
			const c = contrast;
			const s = saturation;
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			applyAdjustments(imageData.data, b, c, s);
			ctx.putImageData(imageData, 0, 0);
			out = canvas.toDataURL('image/png');
			canvas.remove();
		})();
	});
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'What can I adjust?',
			a: 'Brightness, contrast, and saturation with live preview.'
		},
		{
			q: 'Do adjustments upload my photo?',
			a: 'No. Filters run on a canvas in your browser.'
		},
	];
</script>

<svelte:head>
	<title>Adjust Image - iHATEWebP</title>
	<meta
		name="description"
		content="Change brightness, contrast, and saturation in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Adjust Image</h1>
	<p>Tune brightness, contrast, and saturation without uploading your photo.</p>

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
	<div class="mx-auto grid max-w-md gap-3 text-left">
		<label class="text-sm"
			>Brightness ({brightness})
			<Input type="range" min="-100" max="100" bind:value={brightness} />
		</label>
		<label class="text-sm"
			>Contrast ({contrast})
			<Input type="range" min="-100" max="100" bind:value={contrast} />
		</label>
		<label class="text-sm"
			>Saturation ({saturation})
			<Input type="range" min="-100" max="100" bind:value={saturation} />
		</label>
	</div>

	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton
		dataURL={out}
		filename={'adjust_' + files![0].name.replace(/\.[^.]+$/, '') + '.png'}
	/>
{/if}

<ToolFaq items={faqItems} />
