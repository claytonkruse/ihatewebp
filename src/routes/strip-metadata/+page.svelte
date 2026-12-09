<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { readMetadata, stripMetadata, type MetadataReport } from '$lib/metadata';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let before: MetadataReport | undefined = $state();
	let after: MetadataReport | undefined = $state();
	let cleanURL = $state('');
	let cleanName = $state('');
	let cleanSize = $state(0);
	let error = $state('');

	$effect(() => {
		return () => {
			if (cleanURL) URL.revokeObjectURL(cleanURL);
		};
	});

	async function onchange() {
		error = '';
		before = undefined;
		after = undefined;
		if (cleanURL) URL.revokeObjectURL(cleanURL);
		cleanURL = '';
		if (!files?.length) return;

		const file = files[0];
		try {
			const bytes = new Uint8Array(await file.arrayBuffer());
			const cleaned = stripMetadata(bytes);
			const cleanFile = new File([cleaned], file.name, { type: file.type });

			before = await readMetadata(file);
			after = await readMetadata(cleanFile);
			cleanSize = cleaned.length;
			cleanName = file.name.replace(/(\.[^.]+)?$/, '_clean$1');
			cleanURL = URL.createObjectURL(cleanFile);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not clean that file.';
		}
	}

	function formatSize(bytes: number): string {
		return bytes < 1024 * 1024
			? Math.ceil(bytes / 1024) + ' KB'
			: (bytes / 1024 / 1024).toFixed(1) + ' MB';
	}
</script>

<svelte:head>
	<title>Remove Image Metadata - iHATEWebP</title>
	<meta
		name="description"
		content="Remove EXIF data, GPS locations, dates and text from JPEG and PNG images without changing the picture. Free, and the file never leaves your device."
	/>
	<meta
		name="keywords"
		content="remove exif,strip metadata,remove gps from photo,clean image metadata"
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Remove Image Metadata</h1>
	<p class:hidden={files?.length}>
		Strip the hidden details from a JPEG or PNG, such as the camera, the dates and the GPS location.
		The picture itself is copied byte for byte, so it looks exactly the same.
	</p>
</hgroup>

<br />
<FileSelector accept="image/jpeg,image/png" bind:files {onchange} />

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if before && after}
	<br />
	<h2 class="font-bold">Result</h2>
	<p>
		Removed {before.fields.length - after.fields.length} of {before.fields.length} metadata entries.
		{#if before.hasLocation && !after.hasLocation}
			The GPS location is gone.
		{/if}
	</p>
	<p class="text-sm text-muted-foreground">
		{formatSize(files![0].size)} &rarr; {formatSize(cleanSize)}
	</p>
	<p class="mx-auto mt-2 max-w-lg text-sm">
		This removes metadata only. Anything visible in the picture, such as a name on a sign or a face,
		stays.
	</p>

	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		onclick={() => ImageUtils.save(cleanURL, cleanName)}
	>
		<Save /> Save Clean Image
	</Button>
{/if}
