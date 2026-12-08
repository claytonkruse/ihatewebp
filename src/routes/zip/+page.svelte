<script lang="ts">
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let working = $state(false);
	let error = $state('');

	async function createArchive() {
		if (!files?.length) return;

		working = true;
		error = '';
		try {
			const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
			for (const file of files) await writer.add(file.name, new zip.BlobReader(file));

			const blob = await writer.close();
			ImageUtils.save(URL.createObjectURL(blob), 'archive.zip');
		} catch {
			error = 'Could not create the archive. Check that every file has a different name.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Create a ZIP Archive - iHATEWebP</title>
	<meta
		name="description"
		content="Put files into a ZIP archive for free. Everything happens in your browser, so your files are never uploaded."
	/>
	<meta name="keywords" content="zip,zipper,archive,compress files,create zip" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Create a ZIP Archive</h1>
	<p class:hidden={files?.length}>Select any files to bundle them into one ZIP archive.</p>
</hgroup>

<br />
<FileSelector multiple bind:files />

{#if files?.length}
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		disabled={working}
		onclick={createArchive}
	>
		<Save />
		{working ? 'Creating...' : 'Save ZIP'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
