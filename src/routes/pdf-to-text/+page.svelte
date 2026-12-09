<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { pdfToText } from '$lib/pdf/render';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let text = $state('');
	let working = $state(false);
	let error = $state('');

	async function run() {
		if (!files?.length) return;
		working = true;
		error = '';
		text = '';
		try {
			text = await pdfToText(await fileToBytes(files[0]));
			if (!text.trim()) error = 'No extractable text was found in this PDF.';
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not extract text from that PDF.';
		} finally {
			working = false;
		}
	}

	function save() {
		if (!files?.length || !text) return;
		const encoder = new TextEncoder();
		downloadBytes(encoder.encode(text), `${stem(files[0].name)}.txt`, 'text/plain');
	}

	async function copy() {
		if (!text) return;
		await navigator.clipboard.writeText(text);
	}

	const faqItems = [
		{
			q: 'Does this do OCR?',
			a: 'No. It extracts existing text layers; scanned image-only PDFs may return little text.'
		},
		{ q: 'Is extraction private?', a: 'Yes. pdf.js runs locally in your browser.' },
		{ q: 'Can I copy the result?', a: 'Yes. Extracted text is shown so you can copy or save it.' }
	];
</script>

<svelte:head>
	<title>Extract Text from a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Pull selectable text out of a PDF in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract Text from a PDF</h1>
	<p class:hidden={files?.length}>
		Copy the text content from a PDF without sending the file to a server.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<br />
	<Button class="gap-1" disabled={working} onclick={run}>
		{working ? 'Extracting...' : 'Extract Text'}
	</Button>
{/if}

{#if text}
	<div class="mx-auto mt-4 flex max-w-2xl justify-center gap-2">
		<Button variant="outline" onclick={copy}>Copy</Button>
		<SaveButton label="Save .txt" onsave={save} />
	</div>
	<pre
		class="mx-auto mt-4 max-h-[28rem] max-w-2xl overflow-auto rounded-lg border border-border bg-muted/40 p-4 text-left text-sm whitespace-pre-wrap">{text}</pre>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
