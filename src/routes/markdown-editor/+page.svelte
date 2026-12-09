<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Label } from '$lib/components/ui/label';
	import { renderMarkdown } from '$lib/text/markdown';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-[28rem] w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let source = $state('# Hello\n\nWrite **Markdown** on the left.\n\n- item one\n- item two\n');
	let html = $derived(renderMarkdown(source));

	const faqItems = [
		{ q: 'Is there a live preview?', a: 'Yes. The rendered HTML updates as you edit.' },
		{ q: 'Is Markdown uploaded?', a: 'No. Editing and preview stay in your browser.' }
	];
</script>

<svelte:head>
	<title>Markdown Editor with Live Preview - iHATEWebP</title>
	<meta
		name="description"
		content="Write Markdown with a live HTML preview in your browser. Free, private, and no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Markdown Editor</h1>
	<p>Write Markdown and see a live HTML preview as you type.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto grid max-w-5xl gap-3 text-left md:grid-cols-2">
	<div>
		<Label for="md-source">Markdown</Label>
		<textarea id="md-source" class={ta} bind:value={source}></textarea>
	</div>
	<div>
		<p class="mb-2 text-sm font-medium">Preview</p>
		<article class="prose dark:prose-invert max-w-none rounded-lg border p-4 text-left">
			{@html html}
		</article>
	</div>
</div>

<ToolFaq items={faqItems} />
