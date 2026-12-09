<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { countText } from '$lib/text/count';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-48 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('Type or paste text here.\n\nCount words, characters, lines, and sentences.');
	let stats = $derived(countText(input));

	const faqItems = [
		{
			q: 'What is counted?',
			a: 'Words, characters, lines, and sentences update as the text changes.'
		},
		{ q: 'Does counting upload my draft?', a: 'No. Stats are computed locally in your browser.' }
	];
</script>

<svelte:head>
	<title>Word and Character Counter - iHATEWebP</title>
	<meta
		name="description"
		content="Count words, characters, lines, and sentences live in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Word and Character Counter</h1>
	<p>Live counts for words, characters, lines, and sentences as you type or paste.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<textarea class={ta} bind:value={input}></textarea>
	<ul class="grid grid-cols-2 gap-2 sm:grid-cols-3">
		<li class="rounded-lg border p-3">
			<p class="text-sm text-muted-foreground">Words</p>
			<p class="text-2xl font-bold">{stats.words}</p>
		</li>
		<li class="rounded-lg border p-3">
			<p class="text-sm text-muted-foreground">Characters</p>
			<p class="text-2xl font-bold">{stats.characters}</p>
		</li>
		<li class="rounded-lg border p-3">
			<p class="text-sm text-muted-foreground">No spaces</p>
			<p class="text-2xl font-bold">{stats.charactersNoSpaces}</p>
		</li>
		<li class="rounded-lg border p-3">
			<p class="text-sm text-muted-foreground">Lines</p>
			<p class="text-2xl font-bold">{stats.lines}</p>
		</li>
		<li class="rounded-lg border p-3">
			<p class="text-sm text-muted-foreground">Sentences</p>
			<p class="text-2xl font-bold">{stats.sentences}</p>
		</li>
	</ul>
</div>

<ToolFaq items={faqItems} />
