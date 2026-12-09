<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { compressPdf } from '$lib/pdf/ops';
	import { Save } from '$lib/icons';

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
</script>

<svelte:head>
	<title>Compress a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Shrink a PDF in your browser by re-saving it with object streams. Free, no upload."
	/>
	<meta name="keywords" content="compress pdf,shrink pdf,reduce pdf size" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Compress a PDF</h1>
	<p class:hidden={files?.length}>
		Select a PDF to re-save it more compactly. Gains vary, especially for image-heavy files.
	</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<br />
	<Button class="gap-1 bg-green-700 text-primary-foreground" disabled={working} onclick={run}>
		<Save />
		{working ? 'Compressing...' : 'Save Compressed PDF'}
	</Button>
{/if}

{#if summary}
	<p class="mt-2 text-muted-foreground">{summary}</p>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
