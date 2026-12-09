<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { downloadBlob, downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { extractPages, getPageCount, splitIntoFiles } from '$lib/pdf/ops';
	import { chunkPages, parsePageRanges } from '$lib/pdf/ranges';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let pageCount = $state(0);
	let mode = $state<'range' | 'every'>('range');
	let range = $state('1');
	let pagesPerFile = $state(1);
	let working = $state(false);
	let error = $state('');

	async function onchange() {
		error = '';
		pageCount = 0;
		if (!files?.length) return;
		try {
			pageCount = await getPageCount(await fileToBytes(files[0]));
			range = pageCount > 1 ? `1-${pageCount}` : '1';
		} catch {
			error = 'Could not read that PDF.';
		}
	}

	async function run() {
		if (!files?.length) return;
		working = true;
		error = '';
		try {
			const bytes = await fileToBytes(files[0]);
			const base = stem(files[0].name);

			if (mode === 'range') {
				const pages = parsePageRanges(range, pageCount);
				downloadBytes(await extractPages(bytes, pages), `${base}-pages.pdf`);
			} else {
				const groups = chunkPages(pageCount, pagesPerFile);
				const parts = await splitIntoFiles(bytes, groups);
				if (parts.length === 1) {
					downloadBytes(parts[0].bytes, `${base}-${parts[0].name}`);
				} else {
					const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
					for (const part of parts) {
						await writer.add(part.name, new zip.Uint8ArrayReader(part.bytes));
					}
					downloadBlob(await writer.close(), `${base}-split.zip`);
				}
			}
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not split that PDF.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'Can I extract a page range?',
			a: 'Yes. Choose which pages to keep or how to split the document.'
		},
		{ q: 'Is the PDF uploaded?', a: 'No. Splitting happens locally in your browser.' },
		{ q: 'What do I download?', a: 'One or more PDF files based on the split options you choose.' }
	];
</script>

<svelte:head>
	<title>Split a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Extract PDF pages or split a document into multiple files in your browser. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Split a PDF</h1>
	<p class:hidden={files?.length}>
		Pull out page ranges or break a PDF into smaller files without sending it online.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files {onchange} />

{#if pageCount}
	<br />
	<p class="text-muted-foreground">{pageCount} page{pageCount === 1 ? '' : 's'}</p>

	<div class="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2">
		<Button variant={mode === 'range' ? 'default' : 'outline'} onclick={() => (mode = 'range')}
			>Page range</Button
		>
		<Button variant={mode === 'every' ? 'default' : 'outline'} onclick={() => (mode = 'every')}
			>Split into files</Button
		>
	</div>

	{#if mode === 'range'}
		<div class="mx-auto mt-4 max-w-sm text-left">
			<Label for="range">Pages (e.g. 1,3-5)</Label>
			<Input id="range" class="mt-1" bind:value={range} />
		</div>
	{:else}
		<div class="mx-auto mt-4 max-w-sm text-left">
			<Label for="ppf">Pages per file</Label>
			<Input id="ppf" class="mt-1" type="number" min="1" bind:value={pagesPerFile} />
		</div>
	{/if}

	<br />
	<SaveButton label="Save" busy={working} busyLabel="Working..." onsave={run} />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
