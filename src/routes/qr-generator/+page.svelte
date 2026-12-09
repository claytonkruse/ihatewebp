<script lang="ts">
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

	function downloadPng() {
		if (!pngUrl) return;
		const a = document.createElement('a');
		a.href = pngUrl;
		a.download = 'qrcode.png';
		a.click();
		celebrate();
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
</script>

<svelte:head>
	<title>QR Code Generator - iHATEWebP</title>
	<meta name="description" content="Generate QR codes as PNG or SVG in your browser. No uploads." />
	<meta name="keywords" content="qr,qr code,generator,png,svg" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">QR Code Generator</h1>
	<p>Encode any text or URL as a PNG or SVG QR code. Everything stays in your browser.</p>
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
				<Button onclick={downloadPng} disabled={busy}>Download PNG</Button>
				<Button variant="outline" onclick={downloadSvg} disabled={busy}>Download SVG</Button>
			</div>
		</div>
	{/if}
</div>
