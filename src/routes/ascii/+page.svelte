<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { imageToAscii } from '$lib/tools/image-ops';

	let files: FileList | undefined = $state();
	let src = $state('');
	let cols = $state(80);
	let art = $state('');
	let copied = $state(false);

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				art = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
		})();
	});

	$effect(() => {
		(async () => {
			if (!src) {
				art = '';
				return;
			}
			const width = Math.max(20, Math.min(200, Number(cols) || 80));
			const { canvas, ctx } = await ImageUtils.toCanvas(src);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			art = imageToAscii(imageData.data, canvas.width, canvas.height, width);
			canvas.remove();
		})();
	});

	async function copy() {
		await navigator.clipboard.writeText(art);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'Can I change detail?',
			a: 'Yes. Adjust the column count to make denser or coarser ASCII art.'
		},
		{
			q: 'Does ASCII conversion upload my image?',
			a: 'No. Conversion runs entirely in your browser.'
		},
	];
</script>

<svelte:head>
	<title>ASCII Art from Image - iHATEWebP</title>
	<meta
		name="description"
		content="Turn an image into ASCII art in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">ASCII Art from Image</h1>
	<p>Convert a photo into text art you can copy — processed only on your device.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files>
	{#if src}
		<br />
		<ImagePreview {src} />
	{/if}
</FileSelector>

{#if src}
	<br />
	<label class="text-sm"
		>Columns
		<Input class="mx-auto inline-block w-24" type="number" min="20" max="200" bind:value={cols} />
	</label>
{/if}

{#if art}
	<br />
	<pre
		class="mx-auto max-w-full overflow-auto rounded border bg-secondary p-3 text-left text-[8px] leading-none sm:text-[10px]">{art}</pre
	>
	<br />
	<Button onclick={copy}>{copied ? 'Copied' : 'Copy ASCII'}</Button>
{/if}

<ToolFaq items={faqItems} />
