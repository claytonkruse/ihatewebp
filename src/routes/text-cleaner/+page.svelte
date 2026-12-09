<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Label } from '$lib/components/ui/label';
	import { Switch } from '$lib/components/ui/switch';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { cleanText } from '$lib/text/clean';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-40 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('  hello   world  \n\nhello\nzebra\napple\nhello\n');
	let collapseSpaces = $state(true);
	let removeEmptyLines = $state(true);
	let removeDuplicateLines = $state(true);
	let sortLines = $state(false);
	let sortDescending = $state(false);

	let output = $derived(
		cleanText(input, {
			collapseSpaces,
			removeEmptyLines,
			removeDuplicateLines,
			sortLines,
			sortDescending
		})
	);

	const faqItems = [
		{
			q: 'Can I dedupe and sort?',
			a: 'Yes. Remove duplicates and sort lines after cleaning whitespace.'
		},
		{ q: 'Is text uploaded?', a: 'No. Cleaning runs entirely in your browser.' }
	];
</script>

<svelte:head>
	<title>Clean and Dedupe Text Lines - iHATEWebP</title>
	<meta
		name="description"
		content="Trim spaces, remove empty or duplicate lines, and sort text in your browser. No upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Text Cleaner</h1>
	<p>Trim extra spaces, remove empty or duplicate lines, and optionally sort the result.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<div class="flex flex-wrap gap-4">
		<Label class="flex items-center gap-2 font-normal"
			><Switch bind:checked={collapseSpaces} /> Collapse spaces</Label
		>
		<Label class="flex items-center gap-2 font-normal"
			><Switch bind:checked={removeEmptyLines} /> Remove empty lines</Label
		>
		<Label class="flex items-center gap-2 font-normal"
			><Switch bind:checked={removeDuplicateLines} /> Remove duplicates</Label
		>
		<Label class="flex items-center gap-2 font-normal"
			><Switch bind:checked={sortLines} /> Sort lines</Label
		>
		{#if sortLines}
			<Label class="flex items-center gap-2 font-normal"
				><Switch bind:checked={sortDescending} /> Descending</Label
			>
		{/if}
	</div>
	<textarea class={ta} bind:value={input}></textarea>
	<textarea class={ta} readonly value={output}></textarea>
	<CopyTextButton text={output} />
</div>

<ToolFaq items={faqItems} />
