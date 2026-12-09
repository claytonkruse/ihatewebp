<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Label } from '$lib/components/ui/label';
	import { celebrate } from '$lib/celebrate';
	import * as Select from '$lib/components/ui/select/index.js';
	import {
		generateQrPngDataUrl,
		generateQrSvg,
		svgToBlob,
		type QrErrorCorrection
	} from '$lib/qr/generate';

	const LEVELS: QrErrorCorrection[] = ['L', 'M', 'Q', 'H'];
	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full max-w-xl rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let text = $state('https://ihatewebp.com/');
	let level = $state<QrErrorCorrection>('M');
	let pngUrl = $state('');
	let svg = $state('');
	let error = $state('');
	let busy = $state(false);

	async function generate() {
		busy = true;
		error = '';
		try {
			pngUrl = await generateQrPngDataUrl(text, { errorCorrectionLevel: level, width: 320 });
			svg = await generateQrSvg(text, { errorCorrectionLevel: level, width: 320 });
		} catch (err) {
			pngUrl = '';
			svg = '';
			error = err instanceof Error ? err.message : 'Could not generate a QR code.';
		} finally {
			busy = false;
		}
	}

	function downloadSvg() {
		if (!svg) return;
		const url = URL.createObjectURL(svgToBlob(svg));
		const a = document.createElement('a');
		a.href = url;
		a.download = 'qrcode.svg';
		a.click();
		celebrate();
		URL.revokeObjectURL(url);
	}

	$effect(() => {
		void text;
		void level;
		generate();
	});

	const faqItems = [
		{ q: 'Can I download PNG and SVG?', a: 'Yes. Generate once, then save either format.' },
		{ q: 'Is the QR content uploaded?', a: 'No. Encoding happens entirely in your browser.' }
	];
</script>

<svelte:head>
	<title>QR Code Generator PNG SVG - iHATEWebP</title>
	<meta
		name="description"
		content="Generate QR codes as PNG or SVG from any text or URL in your browser. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">QR Code Generator</h1>
	<p>Encode any text or URL as a PNG or SVG QR code with adjustable error correction.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-xl flex-col gap-3 text-left">
	<Label for="qr-text">Text</Label>
	<textarea id="qr-text" class={ta} bind:value={text}></textarea>

	<Label>Error correction</Label>
	<Select.Root type="single" bind:value={level}>
		<Select.Trigger class="w-full">{level}</Select.Trigger>
		<Select.Content>
			{#each LEVELS as item (item)}
				<Select.Item value={item}>{item}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>

	{#if error}
		<p class="text-sm text-destructive" role="alert">{error}</p>
	{/if}

	{#if pngUrl}
		<div class="flex flex-col items-center gap-3">
			<img
				src={pngUrl}
				alt="Generated QR code"
				class="rounded-lg border bg-white p-2"
				width="256"
				height="256"
			/>
			<div class="flex flex-wrap justify-center gap-2">
				<SaveButton dataURL={pngUrl} filename="qrcode.png" thing="PNG" disabled={busy} />
				<SaveButton thing="SVG" disabled={busy || !svg} onsave={downloadSvg} />
			</div>
		</div>
	{/if}
</div>

<ToolFaq items={faqItems} />
