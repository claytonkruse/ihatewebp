<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { ImageUtils } from '$lib/imageUtils';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'Why export JPEG after flattening?',
			a: 'JPEG has no alpha channel, so transparency must be replaced with a solid color first.'
		},
		{
			q: 'Is flattening private?',
			a: 'Yes. The fill runs in your browser. Nothing is uploaded.'
		}
	];


	let files: FileList | undefined = $state();
	let src = $state('');
	let bgColor = $state('#FFF');

	async function onchange() {
		src = await ImageUtils.rmTransparency(files![0], bgColor);
	}

	function setBg(c: string) {
		bgColor = c;
		onchange();
	}
</script>

<svelte:head>
	<title>Replace Image Transparency - iHATEWebP</title>
	<meta
		name="description"
		content="Flatten transparent pixels onto a solid color and export JPEG in your browser. No uploads."
	/>
</svelte:head>

<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Replace Image Transparency</h1>
	<p>Replace transparent pixels with a solid background color — all on your device.</p>
</hgroup>

<br />
<div class="m-auto max-w-sm">
	<FileSelector bind:files {onchange} />
</div>

{#if src}
	<br />
	<h2 class="font-bold">Background Color</h2>
	<div class="flex justify-center gap-1">
		<Button variant={bgColor === '#FFF' ? 'default' : 'outline'} onclick={() => setBg('#FFF')}
			>White</Button
		>
		<Button variant={bgColor === '#000' ? 'default' : 'outline'} onclick={() => setBg('#000')}
			>Black</Button
		>
	</div>

	<br />
	<img {src} alt="Transparency removed" class="checkerboard m-auto outline-dotted outline-1" />

	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton
		dataURL={src}
		filename={'opaque_' + files![0].name.split('.')[0] + '.jpeg'}
		thing="JPEG"
	/>
{/if}

<ToolSeoExtras category="edit" currentHref="/replace-transparency/" {faqs} />
