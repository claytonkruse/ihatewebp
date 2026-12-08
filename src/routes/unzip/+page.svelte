<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let names: string[] = $state([]);
	let error = $state('');

	async function onchange() {
		names = [];
		error = '';
		if (!files?.length) return;

		try {
			const reader = new zip.ZipReader(new zip.BlobReader(files[0]));
			const entries = await reader.getEntries();
			names = entries.filter((entry) => !entry.directory).map((entry) => entry.filename);
			await reader.close();
		} catch {
			error = 'This file is not a readable ZIP archive.';
		}
	}

	// Saves one entry, or every file when no name is given. Only the file name is kept,
	// so an archive cannot place files outside the download folder.
	async function extract(name?: string) {
		error = '';
		const reader = new zip.ZipReader(new zip.BlobReader(files![0]));
		try {
			for (const entry of await reader.getEntries()) {
				if (entry.directory || (name !== undefined && entry.filename !== name)) continue;

				const blob = await entry.getData(new zip.BlobWriter());
				ImageUtils.save(URL.createObjectURL(blob), entry.filename.split('/').pop()!);
			}
		} catch {
			error = 'Could not extract that file.';
		}
	}
</script>

<svelte:head>
	<title>Extract a ZIP Archive - iHATEWebP</title>
	<meta
		name="description"
		content="Open a ZIP archive and save the files inside, for free. Everything happens in your browser, so your files are never uploaded."
	/>
	<meta name="keywords" content="unzip,unzipper,extract zip,open zip,zip file" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract a ZIP Archive</h1>
	<p class:hidden={files?.length}>Select a ZIP archive to see the files inside and save them.</p>
</hgroup>

<br />
<FileSelector accept=".zip,application/zip" bind:files {onchange} />

{#if names.length}
	<br />
	<h2 class="font-bold">Files in the archive</h2>
	<ul class="mx-auto max-w-lg text-left">
		{#each names as name (name)}
			<li class="flex items-center justify-between gap-2 py-1">
				<span class="break-all">{name}</span>
				<Button variant="outline" size="sm" class="gap-1" onclick={() => extract(name)}
					><Save /> Save</Button
				>
			</li>
		{/each}
	</ul>

	<br />
	<Button class="gap-1 bg-green-700 text-primary-foreground" onclick={() => extract()}>
		<Save /> Save All
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
