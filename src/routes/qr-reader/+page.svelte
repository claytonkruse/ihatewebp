<script lang="ts">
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
</script>

<svelte:head>
	<title>QR Code Reader - iHATEWebP</title>
	<meta name="description" content="Read a QR code from an image in your browser. No uploads." />
	<meta name="keywords" content="qr,qr code,reader,scanner,decode" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">QR Code Reader</h1>
	<p>Drop in a PNG, JPEG, WebP or other image that contains a QR code.</p>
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
		<pre class="overflow-x-auto rounded-lg border bg-secondary/40 p-3 whitespace-pre-wrap">{result}</pre>
		<br />
		<CopyTextButton text={result} />
	</div>
{/if}
