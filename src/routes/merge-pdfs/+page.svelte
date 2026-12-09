<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { mergePdfs } from '$lib/pdf/ops';
	import { Save } from '$lib/icons';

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
</script>

<svelte:head>
	<title>Merge PDFs - iHATEWebP</title>
	<meta
		name="description"
		content="Combine multiple PDF files into one, for free. Everything happens in your browser."
	/>
	<meta name="keywords" content="merge pdf,combine pdf,join pdf,pdf merger" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Merge PDFs</h1>
	<p class:hidden={files?.length}>Select two or more PDFs to combine them into one file.</p>
</hgroup>

<br />
<FileSelector multiple accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<br />
	<Button
		class="gap-1 bg-green-700 text-primary-foreground"
		disabled={working || files.length < 2}
		onclick={run}
	>
		<Save />
		{working ? 'Merging...' : 'Save Merged PDF'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
