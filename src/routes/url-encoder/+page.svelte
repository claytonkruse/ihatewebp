<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import { Button } from '$lib/components/ui/button';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { decodeUrl, encodeUrl } from '$lib/dev/codecs';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-36 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('https://ihatewebp.com/?q=hello world');
	let output = $state('');
	let error = $state('');
	let mode = $state<'encode' | 'decode'>('encode');

	function run() {
		error = '';
		try {
			output = mode === 'encode' ? encodeUrl(input) : decodeUrl(input);
		} catch (err) {
			output = '';
			error = err instanceof Error ? err.message : 'Conversion failed.';
		}
	}

	$effect(() => {
		void input;
		void mode;
		run();
	});
</script>

<svelte:head>
	<title>URL Encode and Decode - iHATEWebP</title>
	<meta
		name="description"
		content="Percent-encode or decode URL components in your browser. Free, private, and no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">URL Encoder / Decoder</h1>
	<p>Percent-encode or decode text for safe use in URLs and query strings.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<div class="flex gap-2">
		<Button variant={mode === 'encode' ? 'default' : 'outline'} onclick={() => (mode = 'encode')}
			>Encode</Button
		>
		<Button variant={mode === 'decode' ? 'default' : 'outline'} onclick={() => (mode = 'decode')}
			>Decode</Button
		>
	</div>
	<textarea class={ta} bind:value={input}></textarea>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
	<textarea class={ta} readonly value={output}></textarea>
	<CopyTextButton text={output} disabled={!output} />
</div>

<ToolOnPageExtras
	currentHref="/url-encoder/"
	faqs={[
		{
			question: 'Encode vs decode — which do I need?',
			answer: 'Encode before putting text in a URL; decode to read percent-encoded values.'
		},
		{
			question: 'Does text leave my device?',
			answer: 'No. Encoding runs entirely in your browser.'
		}
	]}
/>
