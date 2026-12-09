<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';
	import { sizeFromPercent } from '$lib/tools/image-ops';

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let origW = $state(0);
	let origH = $state(0);
	let mode = $state<'px' | 'percent'>('px');
	let width = $state(800);
	let height = $state(600);
	let widthPct = $state(100);
	let heightPct = $state(100);
	let lock = $state(true);
	let fmt = $state('png');

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				out = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			const img = await ImageUtils.loadURL(src);
			origW = img.width;
			origH = img.height;
			width = img.width;
			height = img.height;
			widthPct = 100;
			heightPct = 100;
			img.remove();
			out = '';
		})();
	});

	function onWidthChange() {
		if (!lock || !origW) return;
		if (mode === 'px') height = Math.max(1, Math.round((width * origH) / origW));
		else heightPct = widthPct;
	}

	function onHeightChange() {
		if (!lock || !origH) return;
		if (mode === 'px') width = Math.max(1, Math.round((height * origW) / origH));
		else widthPct = heightPct;
	}

	async function resize() {
		const size =
			mode === 'percent'
				? sizeFromPercent(origW, origH, widthPct, lock ? widthPct : heightPct)
				: { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
		width = size.width;
		height = size.height;
		out = await ImageUtils.resize(src, size.width, size.height, fmt);
	}
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'Can I resize by percent?',
			a: 'Yes. Switch between pixels and percent, and optionally keep the aspect ratio.'
		},
		{
			q: 'Are resized images uploaded?',
			a: 'No. Resizing runs locally in your browser.'
		},
	];
</script>

<svelte:head>
	<title>Resize Image - iHATEWebP</title>
	<meta
		name="description"
		content="Resize an image by pixels or percent in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Resize Image</h1>
	<p>Set width and height in pixels or percent without uploading your file.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files>
	{#if src}
		<figure>
			<ImagePreview {src} />
			<figcaption>{origW}×{origH}</figcaption>
		</figure>
	{/if}
</FileSelector>

{#if src}
	<br />
	<div class="flex justify-center gap-1">
		<Button variant={mode === 'px' ? 'default' : 'outline'} onclick={() => (mode = 'px')}
			>Pixels</Button
		>
		<Button variant={mode === 'percent' ? 'default' : 'outline'} onclick={() => (mode = 'percent')}
			>Percent</Button
		>
		<Button variant={lock ? 'default' : 'outline'} onclick={() => (lock = !lock)}
			>{lock ? 'Aspect locked' : 'Aspect free'}</Button
		>
	</div>

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-2 text-left">
		{#if mode === 'px'}
			<label class="text-sm"
				>Width
				<Input
					type="number"
					bind:value={width}
					oninput={onWidthChange}
				/></label
			>
			<label class="text-sm"
				>Height
				<Input
					type="number"
					bind:value={height}
					oninput={onHeightChange}
				/></label
			>
		{:else}
			<label class="text-sm"
				>Width %
				<Input
					type="number"
					bind:value={widthPct}
					oninput={onWidthChange}
				/></label
			>
			<label class="text-sm"
				>Height %
				<Input
					type="number"
					bind:value={heightPct}
					oninput={onHeightChange}
					disabled={lock}
				/></label
			>
		{/if}
	</div>

	<br />
	<div class="flex justify-center gap-1">
		{#each ['png', 'jpeg', 'webp'] as f (f)}
			<Button variant={fmt === f ? 'default' : 'outline'} onclick={() => (fmt = f)}
				>{f.toUpperCase()}</Button
			>
		{/each}
	</div>

	<br />
	<Button onclick={resize}>Resize</Button>
{/if}

{#if out}
	<br />
	<ImagePreview src={out} />
	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton
		dataURL={out}
		thing={fmt.toUpperCase()}
		filename={`resize_${width}x${height}_` + files![0].name.replace(/\.[^.]+$/, '') + '.' + (fmt === 'jpeg' ? 'jpg' : fmt)}
	/>
{/if}

<ToolFaq items={faqItems} />
