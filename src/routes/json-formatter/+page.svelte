<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Button } from '$lib/components/ui/button';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { formatJson, minifyJson } from '$lib/dev/formatters';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-48 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('{"hello":"world","n":[1,2,3]}');
	let output = $state('');
	let error = $state('');

	function pretty() {
		try {
			output = formatJson(input);
			error = '';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Invalid JSON.';
		}
	}

	function minify() {
		try {
			output = minifyJson(input);
			error = '';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Invalid JSON.';
		}
	}

	$effect(() => {
		void input;
		pretty();
	});

	const faqItems = [
		{
			q: 'What if my JSON is invalid?',
			a: 'The tool shows a clear error so you can fix the syntax.'
		},
		{ q: 'Is JSON uploaded?', a: 'No. Formatting runs entirely in your browser.' }
	];
</script>

<svelte:head>
	<title>JSON Formatter and Minifier - iHATEWebP</title>
	<meta
		name="description"
		content="Pretty-print or minify JSON and catch errors in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">JSON Formatter</h1>
	<p>Pretty-print or minify JSON. Invalid input shows a clear error message.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<textarea class={ta} bind:value={input}></textarea>
	<div class="flex gap-2">
		<Button onclick={pretty}>Pretty print</Button>
		<Button variant="outline" onclick={minify}>Minify</Button>
	</div>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
	<textarea class={ta} readonly value={output}></textarea>
	<CopyTextButton text={output} disabled={!output} />
</div>

<ToolFaq items={faqItems} />
