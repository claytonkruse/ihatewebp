<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let padding = $state(48);
	let radius = $state(16);
	let shadow = $state(24);
	let bg = $state('#1e293b');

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
			const pad = Math.max(0, Number(padding) || 0);
			const rad = Math.max(0, Number(radius) || 0);
			const sh = Math.max(0, Number(shadow) || 0);
			const img = await ImageUtils.loadURL(src);
			const canvas = document.createElement('canvas');
			canvas.width = img.width + pad * 2 + sh;
			canvas.height = img.height + pad * 2 + sh;
			const ctx = canvas.getContext('2d')!;

			ctx.fillStyle = bg;
			ctx.fillRect(0, 0, canvas.width, canvas.height);

			ctx.save();
			ctx.shadowColor = 'rgba(0,0,0,0.45)';
			ctx.shadowBlur = sh;
			ctx.shadowOffsetY = Math.round(sh / 3);
			const x = pad;
			const y = pad;
			ctx.beginPath();
			ctx.roundRect(x, y, img.width, img.height, rad);
			ctx.fillStyle = '#fff';
			ctx.fill();
			ctx.clip();
			ctx.shadowColor = 'transparent';
			ctx.drawImage(img, x, y);
			ctx.restore();

			out = canvas.toDataURL('image/png');
			img.remove();
			canvas.remove();
		})();
	});
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	const faqItems = [
		{
			q: 'What can I customize?',
			a: 'Padding, corner radius, drop shadow, and background color around the screenshot.'
		},
		{
			q: 'Do framed screenshots leave my device?',
			a: 'No. Framing runs in your browser with no uploads.'
		},
	];
</script>

<svelte:head>
	<title>Screenshot Framer - iHATEWebP</title>
	<meta
		name="description"
		content="Frame a screenshot with padding, radius, and shadow in your browser. Free and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Screenshot Framer</h1>
	<p>Place a screenshot on a background with padding, rounded corners, and a shadow.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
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
		<label class="text-sm">Padding <Input type="number" bind:value={padding} /></label>
		<label class="text-sm">Corner radius <Input type="number" bind:value={radius} /></label>
		<label class="text-sm">Shadow <Input type="number" bind:value={shadow} /></label>
		<label class="text-sm">Background <Input type="color" bind:value={bg} /></label>
	</div>

	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton
		dataURL={out}
		filename={'framed_' + files![0].name.replace(/\.[^.]+$/, '') + '.png'}
	/>
{/if}

<ToolFaq items={faqItems} />
