<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { mergePdfs } from '$lib/pdf/ops';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let working = $state(false);
	let error = $state('');

	async function run() {
		if (!files || files.length < 2) {
			error = 'Select at least two PDF files.';
			return;
		}
		working = true;
		error = '';
		try {
			const bytesList = [];
			for (const file of files) bytesList.push(await fileToBytes(file));
			const out = await mergePdfs(bytesList);
			downloadBytes(out, `${stem(files[0].name)}-merged.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not merge those PDFs.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'How many PDFs can I merge?',
			a: 'Pick two or more files; they are joined in the order you select them.'
		},
		{ q: 'Do you upload my documents?', a: 'No. Merging runs with pdf-lib in your browser.' },
		{
			q: 'Are bookmarks preserved?',
			a: 'Page content is combined; advanced PDF features may not carry over.'
		}
	];
</script>

<svelte:head>
	<title>Merge PDFs - iHATEWebP</title>
	<meta
		name="description"
		content="Combine multiple PDFs into one file in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Merge PDFs</h1>
	<p class:hidden={files?.length}>
		Select two or more PDFs and download a single combined document.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector multiple accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<br />
	<SaveButton
		label="Save Merged PDF"
		busy={working}
		busyLabel="Merging..."
		disabled={files.length < 2}
		onsave={run}
	/>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
