<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';

	let files: FileList | undefined = $state();

	let src: string | undefined = $state();

	import { ImageUtils } from '$lib/imageUtils';
	async function onchange() {
		if (!files) return;
		src = await ImageUtils.readDataURL(files[0]);
	}

	let loading = $state(false);

	async function rotateN(n = 1) {
		if (!src) return;

		loading = true;
		// TODO: Make 180 and 270 deg rotations faster.
		for (let i = 0; i < n; i++) src = await ImageUtils.rotate(src);
		loading = false;
	}

	import RotateIcon from '~icons/tabler/rotate-clockwise-2';
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	const faqs = [
		{
			q: 'Can I rotate by arbitrary angles?',
			a: 'This tool rotates in 90° steps (90, 180, or 270). Processing stays in your browser.'
		},
		{
			q: 'Do you upload my image to rotate it?',
			a: 'No. Rotation is done client-side. Files never leave your browser.'
		}
	];

</script>

<svelte:head>
	<title>Rotate Image - iHATEWebP</title>
	<meta
		name="description"
		content="Rotate an image by 90°, 180°, or 270° in your browser. Free, private, and no uploads."
	/>
</svelte:head>

<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Rotate Image</h1>
	<p>Turn a photo in 90° steps without uploading it.</p>
</hgroup>

{#if src}
	<br />
	<div class="flex justify-center gap-1">
		<Button class="gap-1" onclick={() => rotateN()}><RotateIcon /> 90&deg</Button>
		<Button onclick={() => rotateN(2)}>180&deg</Button>
		<Button onclick={() => rotateN(3)}>270&deg</Button>
	</div>
{/if}

<br />
<FileSelector bind:files {onchange}>
	{#if src}
		<img class="checkerboard m-auto max-h-96" class:animate-pulse={loading} {src} alt="Rotated" />
	{/if}
</FileSelector>

{#if src}
	<br />
	<CopyButton dataURL={src} />
	<br />
	<SaveButton dataURL={src} filename={'rotated_' + files![0].name.split('.')[0] + '.png'} />
{/if}

<ToolSeoExtras category="edit" currentHref="/rotate/" {faqs} />
