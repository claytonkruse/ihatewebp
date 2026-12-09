<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Slider } from '$lib/components/ui/slider';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { watermarkPdf } from '$lib/pdf/ops';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let text = $state('DRAFT');
	let opacity = $state(25);
	let working = $state(false);
	let error = $state('');

	async function run() {
		if (!files?.length) return;
		working = true;
		error = '';
		try {
			const out = await watermarkPdf(await fileToBytes(files[0]), {
				text,
				opacity: opacity / 100
			});
			downloadBytes(out, `${stem(files[0].name)}-watermarked.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not watermark that PDF.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{ q: 'Can I choose the watermark text?', a: 'Yes. Enter the text to stamp before saving.' },
		{ q: 'Is my PDF uploaded?', a: 'No. Watermarking stays on your device.' },
		{ q: 'Does it cover every page?', a: 'Yes. The stamp is applied across all pages in the file.' }
	];
</script>

<svelte:head>
	<title>Watermark a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Stamp text across every PDF page in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Watermark a PDF</h1>
	<p class:hidden={files?.length}>
		Add a text watermark to every page, then download the stamped PDF.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<div class="mx-auto mt-4 max-w-sm space-y-4 text-left">
		<div>
			<Label for="wm">Watermark text</Label>
			<Input id="wm" class="mt-1" bind:value={text} />
		</div>
		<div>
			<Label for="op">Opacity ({opacity}%)</Label>
			<Slider id="op" class="mt-3" type="single" min={5} max={80} step={1} bind:value={opacity} />
		</div>
	</div>

	<br />
	<SaveButton label="Save Watermarked PDF" busy={working} busyLabel="Working..." onsave={run} />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
