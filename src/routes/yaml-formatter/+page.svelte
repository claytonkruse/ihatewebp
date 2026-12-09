<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Button } from '$lib/components/ui/button';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { formatYaml, yamlToJson } from '$lib/dev/formatters';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-48 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('hello: world\nlist:\n  - one\n  - two\n');
	let output = $state('');
	let error = $state('');
	let mode = $state<'yaml' | 'json'>('yaml');

	function run() {
		try {
			output = mode === 'yaml' ? formatYaml(input) : yamlToJson(input);
			error = '';
		} catch (err) {
			output = '';
			error = err instanceof Error ? err.message : 'Invalid YAML.';
		}
	}

	$effect(() => {
		void input;
		void mode;
		run();
	});

	const faqItems = [
		{
			q: 'Can I convert YAML to JSON?',
			a: 'Yes. Format YAML or emit an equivalent JSON document.'
		},
		{ q: 'Does YAML leave my device?', a: 'No. Parsing and conversion stay local.' }
	];
</script>

<svelte:head>
	<title>YAML Formatter and YAML to JSON - iHATEWebP</title>
	<meta
		name="description"
		content="Pretty-print YAML or convert YAML to JSON in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">YAML Formatter</h1>
	<p>Pretty-print YAML or convert it to JSON without leaving your browser.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<textarea class={ta} bind:value={input}></textarea>
	<div class="flex gap-2">
		<Button variant={mode === 'yaml' ? 'default' : 'outline'} onclick={() => (mode = 'yaml')}
			>Format YAML</Button
		>
		<Button variant={mode === 'json' ? 'default' : 'outline'} onclick={() => (mode = 'json')}
			>YAML → JSON</Button
		>
	</div>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
	<textarea class={ta} readonly value={output}></textarea>
	<CopyTextButton text={output} disabled={!output} />
</div>

<ToolFaq items={faqItems} />
