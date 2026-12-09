<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils } from '$lib/imageUtils';

	type Tool = 'text' | 'box' | 'arrow';

	let files: FileList | undefined = $state();
	let src = $state('');
	let out = $state('');
	let tool: Tool = $state('text');
	let text = $state('Caption');
	let color = $state('#ff0000');
	let x1 = $state(40);
	let y1 = $state(40);
	let x2 = $state(200);
	let y2 = $state(120);

	$effect(() => {
		(async () => {
			if (!files?.length) {
				src = '';
				out = '';
				return;
			}
			src = await ImageUtils.readDataURL(files[0]);
			out = src;
		})();
	});

	async function apply() {
		const { canvas, ctx } = await ImageUtils.toCanvas(out || src);
		ctx.strokeStyle = color;
		ctx.fillStyle = color;
		ctx.lineWidth = Math.max(2, Math.round(Math.min(canvas.width, canvas.height) * 0.008));
		if (tool === 'text') {
			ctx.font = `${Math.round(Math.min(canvas.width, canvas.height) * 0.06)}px sans-serif`;
			ctx.fillText(text, x1, y1);
		} else if (tool === 'box') {
			ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
		} else {
			ctx.beginPath();
			ctx.moveTo(x1, y1);
			ctx.lineTo(x2, y2);
			ctx.stroke();
			const angle = Math.atan2(y2 - y1, x2 - x1);
			const head = ctx.lineWidth * 4;
			ctx.beginPath();
			ctx.moveTo(x2, y2);
			ctx.lineTo(x2 - head * Math.cos(angle - 0.4), y2 - head * Math.sin(angle - 0.4));
			ctx.lineTo(x2 - head * Math.cos(angle + 0.4), y2 - head * Math.sin(angle + 0.4));
			ctx.closePath();
			ctx.fill();
		}
		out = canvas.toDataURL('image/png');
		canvas.remove();
	}
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'What can I draw?',
			a: 'Text labels, arrows, and boxes with a color picker — useful for quick markups.'
		},
		{
			q: 'Is annotation private?',
			a: 'Yes. Drawing stays in your browser. Nothing is uploaded.'
		},
	];
</script>

<svelte:head>
	<title>Annotate Image - iHATEWebP</title>
	<meta
		name="description"
		content="Draw text, arrows, and boxes on an image in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Annotate Image</h1>
	<p>Mark up a screenshot with text, arrows, and boxes — all on your device.</p>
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
	<div class="flex flex-wrap justify-center gap-1">
		{#each [
			['text', 'Text'],
			['box', 'Box'],
			['arrow', 'Arrow']
		] as [id, label] (id)}
			<Button variant={tool === id ? 'default' : 'outline'} onclick={() => (tool = id as Tool)}
				>{label}</Button
			>
		{/each}
	</div>

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-2 text-left">
		{#if tool === 'text'}
			<label class="col-span-2 text-sm">Text <Input bind:value={text} /></label>
		{/if}
		<label class="text-sm">X1 <Input type="number" bind:value={x1} /></label>
		<label class="text-sm">Y1 <Input type="number" bind:value={y1} /></label>
		{#if tool !== 'text'}
			<label class="text-sm">X2 <Input type="number" bind:value={x2} /></label>
			<label class="text-sm">Y2 <Input type="number" bind:value={y2} /></label>
		{/if}
		<label class="col-span-2 text-sm">Color <Input type="color" bind:value={color} /></label>
	</div>

	<br />
	<Button onclick={apply}>Add annotation</Button>
	<br />
	<CopyButton dataURL={out} />
	<br />
	<SaveButton
		dataURL={out}
		filename={'annotate_' + files![0].name.replace(/\.[^.]+$/, '') + '.png'}
	/>
{/if}

<ToolSeoExtras category="edit" currentHref="/annotate/" {faqs} />
