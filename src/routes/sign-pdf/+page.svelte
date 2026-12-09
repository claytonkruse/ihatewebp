<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { getPageCount, signPdf } from '$lib/pdf/ops';
	import { Save } from '$lib/icons';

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
</script>

<svelte:head>
	<title>Sign a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Add a typed signature to a PDF page in your browser. Free, no upload."
	/>
	<meta name="keywords" content="sign pdf,pdf signature,e-sign pdf" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Sign a PDF</h1>
	<p class:hidden={files?.length}>Select a PDF and type a signature to stamp on a page.</p>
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
			<Input
				id="page"
				class="mt-1"
				type="number"
				min="1"
				max={pageCount}
				bind:value={pageNumber}
			/>
		</div>
	</div>

	<br />
	<Button class="gap-1 bg-green-700 text-primary-foreground" disabled={working} onclick={run}>
		<Save />
		{working ? 'Signing...' : 'Save Signed PDF'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
