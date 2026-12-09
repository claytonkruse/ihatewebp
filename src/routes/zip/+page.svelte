<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { ImageUtils } from '$lib/imageUtils';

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

	const faqItems = [
		{
			q: 'Which files can I zip?',
			a: 'Any files your browser can read from disk — images, docs, and more.'
		},
		{
			q: 'Are files uploaded to create the ZIP?',
			a: 'No. Archiving happens locally; files never leave your device.'
		}
	];
</script>

<svelte:head>
	<title>Create a ZIP Archive - iHATEWebP</title>
	<meta
		name="description"
		content="Put files into a ZIP archive in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Create a ZIP Archive</h1>
	<p class:hidden={files?.length}>Select any files to bundle them into one ZIP archive.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector multiple bind:files />

{#if files?.length}
	<br />
	<SaveButton label="Save ZIP" busy={working} busyLabel="Creating..." onsave={createArchive} />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
