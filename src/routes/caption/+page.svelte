<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ImageUtils, type CaptionStyle } from '$lib/imageUtils';

	let files: FileList | undefined = $state();
	let originalSrc = $state('');
	let src = $state('');
	let text = $state('');
	let style: CaptionStyle = $state('polaroid');

	$effect(() => {
		(async () => (src = originalSrc ? await ImageUtils.caption(originalSrc, text, style) : ''))();
	});

	async function onchange() {
		if (!files) return;
		originalSrc = await ImageUtils.readDataURL(files[0]);
	}

	function P(s: CaptionStyle) {
		return {
			variant: (s === style ? 'default' : 'outline') as 'default' | 'outline',
			onclick: () => (style = s)
		};
	}
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'What caption styles are available?',
			a: 'A Polaroid-style frame under the photo, or a caption bar along the bottom edge.'
		},
		{
			q: 'Is captioning private?',
			a: 'Yes. Text is drawn in your browser. Nothing is uploaded.'
		},
	];
</script>

<svelte:head>
	<title>Add Caption to Image - iHATEWebP</title>
	<meta
		name="description"
		content="Add a Polaroid or bar caption to an image in your browser. Free, private, and no uploads."
	/>
</svelte:head>



<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Add Caption to Image</h1>
	<p>Write a caption under your photo in a Polaroid-style frame, or over its bottom edge.</p>
</hgroup>
<br />
<FileSelector accept="image/*" preview bind:files {onchange}>
	{#if files?.length}
		<br />
		<ImagePreview {src}></ImagePreview>
	{/if}
</FileSelector>

{#if files?.length}
	<br />
	<h2 class="font-bold">Caption</h2>
	<Input type="text" bind:value={text} placeholder="Type a caption" class="m-auto max-w-sm" />

	<br />
	<h2 class="font-bold">Style</h2>
	<div class="flex justify-center gap-1">
		<Button {...P('polaroid')}>Polaroid</Button>
		<Button {...P('bar')}>Bar</Button>
	</div>

	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton
		dataURL={src}
		filename={'captioned_' + files[0].name.split('.')[0] + '.png'}
		thing="PNG"
	/>
{/if}

<ToolSeoExtras category="edit" currentHref="/caption/" {faqs} />
