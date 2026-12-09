<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Button } from '$lib/components/ui/button';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { decodeBase64, encodeBase64 } from '$lib/dev/codecs';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-36 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('Hello, world');
	let output = $state('');
	let error = $state('');
	let mode = $state<'encode' | 'decode'>('encode');

	function run() {
		error = '';
		try {
			output = mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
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

	const faqItems = [
		{
			q: 'Is UTF-8 supported?',
			a: 'Yes. Non-ASCII text is handled safely when encoding and decoding.'
		},
		{ q: 'Is my text uploaded?', a: 'No. Conversion stays in your browser.' }
	];
</script>

<svelte:head>
	<title>Base64 Encode and Decode - iHATEWebP</title>
	<meta
		name="description"
		content="Encode or decode Base64 text with UTF-8 support in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Base64 Encoder / Decoder</h1>
	<p>Convert text to Base64 and back with UTF-8-safe encoding and decoding.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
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

<ToolFaq items={faqItems} />
