<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import Yaw from '~icons/solar/flip-horizontal-bold';
	import Pitch from '~icons/solar/flip-vertical-bold';

	const faqItems = [
		{
			q: 'What does flip yaw vs pitch mean?',
			a: 'Yaw mirrors left–right. Pitch mirrors top–bottom. Both run in your browser.'
		},
		{
			q: 'Are flipped images uploaded?',
			a: 'No. Mirroring happens locally. Nothing leaves your device.'
		}
	];

	let files: FileList | undefined = $state();
	let src = $state('');
	$effect(() => {
		(async () => {
			if (files?.length) src = await ImageUtils.readDataURL(files[0]);
		})();
	});
</script>


<svelte:head>
	<title>Flip Image - iHATEWebP</title>
	<meta
		name="description"
		content="Mirror an image horizontally or vertically in your browser. Free, private, and no uploads."
	/>
</svelte:head>

<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Flip Image</h1>
	<p>Flip left–right or top–bottom without uploading your photo.</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="image/*" preview bind:files>
	{#if src}
		<figure>
			<ImagePreview {src} />
			<figcaption>{files![0].name}</figcaption>
		</figure>
	{/if}
</FileSelector>

{#if src}
	<br />
	<div class="flex justify-center gap-1">
		<Button onclick={async () => (src = await ImageUtils.flipYaw(src))}><Yaw /> Flip Yaw</Button>
		<Button onclick={async () => (src = await ImageUtils.flipPitch(src))}
			><Pitch /> Flip Pitch</Button
		>
	</div>

	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton dataURL={src} filename={'flip_' + files![0].name} thing="PNG" />
{/if}

<ToolFaq items={faqItems} />
