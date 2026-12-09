<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import { Label } from '$lib/components/ui/label';
	import { diffText, summarizeDiff } from '$lib/dev/diff';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-48 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let left = $state('one\ntwo\nthree\n');
	let right = $state('one\nTWO\nthree\nfour\n');
	let lines = $derived(diffText(left, right));
	let summary = $derived(summarizeDiff(lines));
</script>

<svelte:head>
	<title>Text Diff Checker - iHATEWebP</title>
	<meta
		name="description"
		content="Compare two texts line by line in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Diff Checker</h1>
	<p>Compare two blocks of text line by line to spot additions and removals.</p>
</hgroup>

<br />
<div class="mx-auto grid max-w-5xl gap-3 text-left md:grid-cols-2">
	<div>
		<Label for="left">Original</Label>
		<textarea id="left" class={ta} bind:value={left}></textarea>
	</div>
	<div>
		<Label for="right">Changed</Label>
		<textarea id="right" class={ta} bind:value={right}></textarea>
	</div>
</div>

<br />
<p class="text-sm text-muted-foreground">+{summary.added} / −{summary.removed}</p>
<pre class="mx-auto max-w-5xl overflow-x-auto rounded-lg border p-3 text-left font-mono text-sm">
{#each lines as line, i (i)}
		<span class={line.added ? 'bg-green-500/20' : line.removed ? 'bg-red-500/20' : ''}
			>{line.added ? '+' : line.removed ? '-' : ' '}{line.value}</span
		>{/each}
</pre>

<ToolOnPageExtras
	currentHref="/diff-checker/"
	faqs={[
		{
			question: 'How is the diff shown?',
			answer: 'Changes are highlighted line by line so you can scan differences quickly.'
		},
		{ question: 'Is compared text uploaded?', answer: 'No. Diffing runs entirely in your browser.' }
	]}
/>
