<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import * as zip from '@zip.js/zip.js';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Label } from '$lib/components/ui/label';
	import { downloadBlob, fileToBytes, stem } from '$lib/pdf/download';
	import { pdfToImages } from '$lib/pdf/render';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let files: FileList | undefined = $state();
	let scale = $state('2');
	let working = $state(false);
	let error = $state('');
	let previews: { page: number; url: string }[] = $state([]);

	$effect(() => {
		return () => {
			for (const p of previews) URL.revokeObjectURL(p.url);
		};
	});

	async function run() {
		if (!files?.length) return;
		working = true;
		error = '';
		for (const p of previews) URL.revokeObjectURL(p.url);
		previews = [];
		try {
			const images = await pdfToImages(await fileToBytes(files[0]), Number(scale) || 2);
			const base = stem(files[0].name);

			if (images.length === 1) {
				downloadBlob(images[0].blob, `${base}-page-1.png`);
			} else {
				const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
				for (const image of images) {
					await writer.add(`${base}-page-${image.page}.png`, new zip.BlobReader(image.blob));
				}
				downloadBlob(await writer.close(), `${base}-pages.zip`);
			}

			previews = images.map((image) => ({
				page: image.page,
				url: URL.createObjectURL(image.blob)
			}));
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not render that PDF.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{ q: 'What image format do I get?', a: 'PNG pages, zipped together for multi-page PDFs.' },
		{ q: 'Is the PDF uploaded?', a: 'No. Rendering uses pdf.js in your browser.' },
		{
			q: 'Are scanned pages supported?',
			a: 'Yes as images; this tool rasterizes pages rather than OCR.'
		}
	];
</script>

<svelte:head>
	<title>Convert PDF to Images - iHATEWebP</title>
	<meta
		name="description"
		content="Render every PDF page as a PNG in your browser. Multi-page files download as a ZIP. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Convert PDF to Images</h1>
	<p class:hidden={files?.length}>
		Turn each PDF page into a PNG — ZIP-packed when there is more than one page.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<div class="mx-auto mt-4 max-w-sm text-left">
		<Label for="scale">Render scale</Label>
		<select
			id="scale"
			class="border-input bg-background mt-1 flex h-8 w-full rounded-lg border px-2 text-sm"
			bind:value={scale}
		>
			<option value="1">1× (fast)</option>
			<option value="2">2× (default)</option>
			<option value="3">3× (sharp)</option>
		</select>
	</div>

	<br />
	<SaveButton label="Save PNGs" busy={working} busyLabel="Rendering..." onsave={run} />
{/if}

{#if previews.length}
	<ul class="mx-auto mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
		{#each previews as preview (preview.page)}
			<li>
				<figure>
					<img
						src={preview.url}
						alt="Page {preview.page}"
						class="mx-auto max-h-64 border border-border shadow-sm"
					/>
					<figcaption class="mt-1 text-sm text-muted-foreground">Page {preview.page}</figcaption>
				</figure>
			</li>
		{/each}
	</ul>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
