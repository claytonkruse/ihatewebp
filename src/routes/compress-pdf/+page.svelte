<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { compressPdf } from '$lib/pdf/ops';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let working = $state(false);
	let error = $state('');
	let summary = $state('');

	function fmt(n: number) {
		if (n < 1024) return `${n} B`;
		if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
		return `${(n / (1024 * 1024)).toFixed(2)} MB`;
	}

	async function run() {
		if (!files?.length) return;
		working = true;
		error = '';
		summary = '';
		try {
			const input = await fileToBytes(files[0]);
			const result = await compressPdf(input);
			summary = `${fmt(result.before)} → ${fmt(result.after)}`;
			downloadBytes(result.bytes, `${stem(files[0].name)}-compressed.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not compress that PDF.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'How much smaller will it get?',
			a: 'Gains vary. Text-heavy PDFs often shrink; already-optimized image PDFs may change little.'
		},
		{
			q: 'Is compression private?',
			a: 'Yes. The file is processed in your browser and never uploaded.'
		},
		{
			q: 'Does quality change?',
			a: 'This path re-saves structure with object streams; it is not a heavy image recompressor.'
		}
	];
</script>

<svelte:head>
	<title>Compress a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Shrink a PDF in your browser by re-saving with object streams. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Compress a PDF</h1>
	<p class:hidden={files?.length}>
		Re-save a PDF more compactly. Size gains vary, especially for image-heavy files.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<br />
	<SaveButton label="Save Compressed PDF" busy={working} busyLabel="Compressing..." onsave={run} />
{/if}

{#if summary}
	<p class="mt-2 text-muted-foreground">{summary}</p>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
