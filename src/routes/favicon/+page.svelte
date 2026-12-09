<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { buildIco, buildManifest, dataURLToBytes } from './pack';

	const faqItems = [
		{
			q: 'What is in the favicon pack?',
			a: 'A multi-size favicon.ico, PNG icons for browsers, Apple, and Android, plus a site.webmanifest — downloaded as a ZIP.'
		},
		{
			q: 'Does icon generation upload my image?',
			a: 'No. Resizing and packing run entirely in your browser.'
		}
	];

	// The PNG icons in the pack. The file names match the ones in static/.
	const PNG_ICONS = [
		{ name: 'favicon-16x16.png', size: 16 },
		{ name: 'favicon-32x32.png', size: 32 },
		{ name: 'apple-touch-icon.png', size: 180 },
		{ name: 'android-chrome-192x192.png', size: 192 },
		{ name: 'android-chrome-512x512.png', size: 512 }
	];
	// Sizes stored inside favicon.ico.
	const ICO_SIZES = [16, 32, 48];

	let files: FileList | undefined = $state();
	let originalSrc = $state('');
	let preview = $state('');
	let working = $state(false);

	async function onchange() {
		if (!files) return;
		originalSrc = await ImageUtils.readDataURL(files[0]);
		preview = await ImageUtils.squareResize(originalSrc, 180);
	}

	async function savePack() {
		if (!originalSrc) return;

		working = true;
		try {
			const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));

			const icoImages = [];
			for (const size of ICO_SIZES) {
				const png = dataURLToBytes(await ImageUtils.squareResize(originalSrc, size));
				icoImages.push({ size, png });
			}
			await writer.add('favicon.ico', new zip.Uint8ArrayReader(buildIco(icoImages)));

			for (const icon of PNG_ICONS) {
				const png = dataURLToBytes(await ImageUtils.squareResize(originalSrc, icon.size));
				await writer.add(icon.name, new zip.Uint8ArrayReader(png));
			}

			await writer.add('site.webmanifest', new zip.TextReader(buildManifest()));

			const blob = await writer.close();
			ImageUtils.save(URL.createObjectURL(blob), 'favicon_pack.zip');
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Favicon Maker - iHATEWebP</title>
	<meta
		name="description"
		content="Build a favicon pack from one image in your browser: ICO, PNG icons, and a web manifest. No uploads."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Favicon Maker</h1>
	<p class:hidden={files?.length}>
		Turn one image into a website icon pack. It is cropped to a square from the center.
	</p>

	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="image/*" bind:files {onchange}>
	{#if preview}
		<br />
		<img src={preview} alt="Icon preview" class="checkerboard m-auto h-32 w-32" />
	{/if}
</FileSelector>

{#if files?.length}
	<br />
	<h2 class="font-bold">Included in the pack</h2>
	<ul class="mx-auto max-w-sm text-left text-sm">
		<li>favicon.ico (16, 32 and 48 pixels)</li>
		{#each PNG_ICONS as icon (icon.name)}
			<li>{icon.name} ({icon.size} pixels)</li>
		{/each}
		<li>site.webmanifest</li>
	</ul>

	<br />
	<SaveButton label="Save Icon Pack" busy={working} busyLabel="Creating..." onsave={savePack} />
{/if}

<ToolFaq items={faqItems} />
