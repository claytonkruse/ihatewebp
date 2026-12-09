<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { decodeQrFromFile } from '$lib/qr/read';

	let files = $state<FileList>();
	let result = $state('');
	let error = $state('');
	let preview = $state('');

	async function onchange() {
		error = '';
		result = '';
		preview = '';
		const file = files?.[0];
		if (!file) return;
		preview = URL.createObjectURL(file);
		try {
			const decoded = await decodeQrFromFile(file);
			if (!decoded) {
				error = 'No QR code found in that image.';
				return;
			}
			result = decoded.text;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not read the image.';
		}
	}

	const faqItems = [
		{
			q: 'Which image types work?',
			a: 'Common browser-decodable images such as PNG, JPEG, and WebP.'
		},
		{
			q: 'Does the image get uploaded?',
			a: 'No. Decoding runs locally — the file never leaves your device.'
		}
	];
</script>

<svelte:head>
	<title>QR Code Reader from Image - iHATEWebP</title>
	<meta
		name="description"
		content="Read a QR code from a PNG, JPEG, or WebP image in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">QR Code Reader</h1>
	<p>Drop in a PNG, JPEG, WebP, or similar image that contains a QR code to decode it.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector bind:files {onchange} accept="image/*" preview={false} />

{#if preview}
	<br />
	<img src={preview} alt="" class="mx-auto max-h-64 rounded-lg border" />
{/if}

{#if error}
	<br />
	<p class="text-destructive" role="alert">{error}</p>
{/if}

{#if result}
	<br />
	<div class="mx-auto max-w-xl text-left">
		<p class="mb-2 font-bold">Decoded text</p>
		<pre
			class="overflow-x-auto rounded-lg border bg-secondary/40 p-3 whitespace-pre-wrap">{result}</pre>
		<br />
		<CopyTextButton text={result} />
	</div>
{/if}

<ToolFaq items={faqItems} />
