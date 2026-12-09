<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';
	import { buildIco, buildManifest, dataURLToBytes } from './pack';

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
	<title>Website Icon Maker - iHATEWebP</title>
	<meta
		name="description"
		content="Make a favicon pack from one image: favicon.ico, PNG icons for browsers, Apple and Android, and a web manifest. Free and private."
	/>
	<meta
		name="keywords"
		content="favicon,favicon maker,icon generator,apple touch icon,web manifest"
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Website Icon Maker</h1>
	<p class:hidden={files?.length}>
		Turn one image into a favicon pack for your website. Any image works. It is cropped to a square
		from the center.
	</p>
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
	<Button class="gap-1 bg-green-700 text-primary-foreground" disabled={working} onclick={savePack}>
		<Save />
		{working ? 'Creating...' : 'Save Icon Pack'}
	</Button>
{/if}
