<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { formatSql } from '$lib/dev/formatters';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-48 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('select a,b from users where id=1 and active=true order by created_at desc');
	let output = $state('');
	let error = $state('');

	$effect(() => {
		try {
			output = input.trim() ? formatSql(input) : '';
			error = '';
		} catch (err) {
			output = '';
			error = err instanceof Error ? err.message : 'Could not format SQL.';
		}
	});

	const faqItems = [
		{
			q: 'Does this run my SQL?',
			a: 'No. It only formats the text — nothing is executed against a database.'
		},
		{ q: 'Is my query uploaded?', a: 'No. Formatting happens in your browser.' }
	];
</script>

<svelte:head>
	<title>SQL Formatter - iHATEWebP</title>
	<meta
		name="description"
		content="Pretty-print SQL queries in your browser so they are easier to read. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">SQL Formatter</h1>
	<p>Pretty-print SQL so queries are easier to read, share, and review.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<textarea class={ta} bind:value={input}></textarea>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
	<textarea class={ta} readonly value={output}></textarea>
	<CopyTextButton text={output} disabled={!output} />
</div>

<ToolFaq items={faqItems} />
