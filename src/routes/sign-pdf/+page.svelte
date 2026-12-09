<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { getPageCount, signPdf } from '$lib/pdf/ops';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let pageCount = $state(0);
	let signature = $state('');
	let pageNumber = $state(1);
	let working = $state(false);
	let error = $state('');

	async function onchange() {
		error = '';
		pageCount = 0;
		if (!files?.length) return;
		try {
			pageCount = await getPageCount(await fileToBytes(files[0]));
			pageNumber = pageCount;
		} catch {
			error = 'Could not read that PDF.';
		}
	}

	async function run() {
		if (!files?.length) return;
		working = true;
		error = '';
		try {
			const out = await signPdf(await fileToBytes(files[0]), {
				text: signature,
				pageNumber
			});
			downloadBytes(out, `${stem(files[0].name)}-signed.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not sign that PDF.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'Is this a legal e-signature service?',
			a: 'It stamps typed text onto the PDF locally. It is not a certificate-based signing platform.'
		},
		{ q: 'Does the PDF leave my device?', a: 'No. Signing runs entirely in your browser.' },
		{ q: 'Can I pick the page?', a: 'Yes. Choose which page receives the signature stamp.' }
	];
</script>

<svelte:head>
	<title>Sign a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Add a typed signature stamp to a PDF page in your browser. Free, private, and no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Sign a PDF</h1>
	<p class:hidden={files?.length}>
		Type a signature and place it on a chosen page before downloading the signed PDF.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files {onchange} />

{#if pageCount}
	<div class="mx-auto mt-4 max-w-sm space-y-3 text-left">
		<div>
			<Label for="sig">Signature</Label>
			<Input id="sig" class="mt-1" placeholder="Your name" bind:value={signature} />
		</div>
		<div>
			<Label for="page">Page (1–{pageCount})</Label>
			<Input id="page" class="mt-1" type="number" min="1" max={pageCount} bind:value={pageNumber} />
		</div>
	</div>

	<br />
	<SaveButton label="Save Signed PDF" busy={working} busyLabel="Signing..." onsave={run} />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
