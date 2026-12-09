<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { buildJsonTree, parseJsonText, type JsonTreeNode } from '$lib/data/jsonTree';
	import JsonNode from './JsonNode.svelte';

	let files: FileList | undefined = $state();
	let text = $state('');
	let tree: JsonTreeNode | null = $state(null);
	let error = $state('');

	async function loadFile() {
		error = '';
		tree = null;
		if (!files?.length) return;
		try {
			text = await files[0].text();
			parseText();
		} catch {
			error = 'Could not read that file.';
		}
	}

	function parseText() {
		error = '';
		const parsed = parseJsonText(text);
		if (!parsed.ok) {
			error = parsed.error;
			tree = null;
			return;
		}
		tree = buildJsonTree(parsed.value);
	}
</script>

<svelte:head>
	<title>JSON Tree Viewer - iHATEWebP</title>
	<meta
		name="description"
		content="Browse JSON as an expandable tree in your browser. Paste or open a file — nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">JSON Viewer</h1>
	<p>Open a JSON file or paste JSON and browse it as an expandable tree.</p>
</hgroup>

<br />
<FileSelector bind:files accept=".json,application/json,text/plain" onchange={loadFile} />

<br />
<textarea
	class="mx-auto block h-40 w-full max-w-2xl rounded-md border bg-transparent p-3 font-mono text-sm"
	placeholder="Or paste JSON here…"
	bind:value={text}></textarea>

<br />
<div class="flex justify-center gap-2">
	<Button onclick={parseText}>Parse</Button>
	{#if tree}
		<Button
			variant="outline"
			onclick={() => {
				tree = null;
				text = '';
				files = undefined;
			}}>Clear</Button
		>
	{/if}
</div>

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if tree}
	<br />
	<div class="mx-auto max-w-3xl overflow-x-auto rounded border p-3 text-left font-mono text-sm">
		<JsonNode node={tree} depth={0} />
	</div>
{/if}

<ToolOnPageExtras
	currentHref="/json-viewer/"
	relatedHrefs={['/json-formatter/', '/yaml-formatter/', '/csv-viewer/', '/jwt-inspector/']}
	faqs={[
		{
			question: 'Paste or file — which works?',
			answer: 'Both. Paste JSON or open a .json file from your device.'
		},
		{
			question: 'Does JSON leave my browser?',
			answer: 'No. Parsing and tree rendering happen entirely on your device.'
		}
	]}
/>
