<script lang="ts">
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
</script>

<svelte:head>
	<title>SQL Formatter - iHATEWebP</title>
	<meta name="description" content="Pretty-print SQL queries in your browser." />
	<meta name="keywords" content="sql,formatter,pretty print" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">SQL Formatter</h1>
	<p>Pretty-print SQL so it is easier to read and share.</p>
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
