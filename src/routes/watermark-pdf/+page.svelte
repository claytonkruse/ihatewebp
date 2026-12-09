<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Slider } from '$lib/components/ui/slider';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { watermarkPdf } from '$lib/pdf/ops';
	import { Save } from '$lib/icons';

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
</script>

<svelte:head>
	<title>Add a PDF Watermark - iHATEWebP</title>
	<meta
		name="description"
		content="Stamp a text watermark across every page of a PDF in your browser."
	/>
	<meta name="keywords" content="pdf watermark,add watermark,stamp pdf" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Add a Watermark</h1>
	<p class:hidden={files?.length}>Select a PDF and choose the watermark text to stamp on every page.</p>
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
			<Slider
				id="op"
				class="mt-3"
				type="single"
				min={5}
				max={80}
				step={1}
				bind:value={opacity}
			/>
		</div>
	</div>

	<br />
	<Button class="gap-1 bg-green-700 text-primary-foreground" disabled={working} onclick={run}>
		<Save />
		{working ? 'Working...' : 'Save Watermarked PDF'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
