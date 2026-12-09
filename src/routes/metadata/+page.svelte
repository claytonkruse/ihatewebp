<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { readMetadata, type MetadataReport } from '$lib/metadata';

	let files: FileList | undefined = $state();
	let report: MetadataReport | undefined = $state();
	let dimensions = $state('');

	async function onchange() {
		report = undefined;
		dimensions = '';
		if (!files?.length) return;

		const file = files[0];
		report = await readMetadata(file);

		try {
			const img = await ImageUtils.loadFile(file);
			dimensions = `${img.naturalWidth} × ${img.naturalHeight} px`;
			img.remove();
		} catch {
			dimensions = 'Not shown, the browser cannot decode this image';
		}
	}

	function formatSize(bytes: number): string {
		return bytes < 1024 * 1024
			? Math.ceil(bytes / 1024) + ' KB'
			: (bytes / 1024 / 1024).toFixed(1) + ' MB';
	}
</script>

<svelte:head>
	<title>Image Metadata Viewer - iHATEWebP</title>
	<meta
		name="description"
		content="See the hidden details inside a JPEG or PNG: camera, dates, software and GPS location. Free, and the file never leaves your device."
	/>
	<meta name="keywords" content="image metadata,exif viewer,exif,photo metadata,gps location" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Image Metadata Viewer</h1>
	<p class:hidden={files?.length}>
		See the details stored inside a photo, such as the camera, the dates and whether it records
		where it was taken. The file never leaves your device.
	</p>
</hgroup>

<br />
<FileSelector accept="image/*" bind:files {onchange} />

{#if report}
	<br />
	{#if report.hasLocation}
		<p class="mx-auto max-w-lg rounded-lg border border-red-500 p-2 text-red-500">
			This file records a GPS location, so anyone you share it with can see where it was taken.
		</p>
	{/if}

	<br />
	<table class="mx-auto max-w-lg text-left">
		<tbody>
			<tr>
				<th class="pr-4 align-top font-bold">File name</th>
				<td class="break-all">{files![0].name}</td>
			</tr>
			<tr>
				<th class="pr-4 align-top font-bold">Format</th>
				<td>{report.format}</td>
			</tr>
			<tr>
				<th class="pr-4 align-top font-bold">File size</th>
				<td>{formatSize(files![0].size)}</td>
			</tr>
			{#if dimensions}
				<tr>
					<th class="pr-4 align-top font-bold">Dimensions</th>
					<td>{dimensions}</td>
				</tr>
			{/if}
			{#each report.fields as field, i (i)}
				<tr>
					<th class="pr-4 align-top font-bold">{field.label}</th>
					<td class="break-all">{field.value}</td>
				</tr>
			{/each}
		</tbody>
	</table>

	{#if !report.fields.length}
		<p class="mt-2">No embedded metadata was found in this file.</p>
	{/if}

	<br />
	<Button variant="outline" href="/strip-metadata/">Remove This Metadata</Button>
{/if}
