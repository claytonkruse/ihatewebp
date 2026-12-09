<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Switch } from '$lib/components/ui/switch';
	import { testRegex } from '$lib/dev/regex';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-40 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let pattern = $state('\\w+');
	let input = $state('Hello, world 123');
	let flagI = $state(false);
	let flagM = $state(false);
	let flagS = $state(false);

	let flags = $derived(`${flagI ? 'i' : ''}${flagM ? 'm' : ''}${flagS ? 's' : ''}g`);
	let result = $derived(testRegex(pattern, flags, input));

	const faqItems = [
		{
			q: 'Are matches updated live?',
			a: 'Yes. Changing the pattern or sample text refreshes matches immediately.'
		},
		{
			q: 'Does my sample text leave the device?',
			a: 'No. Testing runs in your browser with nothing uploaded.'
		}
	];
</script>

<svelte:head>
	<title>Regex Tester Online - iHATEWebP</title>
	<meta
		name="description"
		content="Test a regular expression against sample text and see matches live in your browser. No upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Regex Tester</h1>
	<p>Try a pattern against sample text and see every match as you type.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<Label for="pattern">Pattern</Label>
	<Input id="pattern" class="font-mono" bind:value={pattern} />

	<div class="flex flex-wrap gap-4">
		<Label class="flex items-center gap-2 font-normal"><Switch bind:checked={flagI} /> i</Label>
		<Label class="flex items-center gap-2 font-normal"><Switch bind:checked={flagM} /> m</Label>
		<Label class="flex items-center gap-2 font-normal"><Switch bind:checked={flagS} /> s</Label>
	</div>

	<Label for="haystack">Text</Label>
	<textarea id="haystack" class={ta} bind:value={input}></textarea>

	{#if result.error}
		<p class="text-sm text-destructive" role="alert">{result.error}</p>
	{:else}
		<p class="text-sm text-muted-foreground">{result.matches.length} match(es)</p>
		<ul class="grid gap-2">
			{#each result.matches as match, i (i)}
				<li class="rounded-lg border p-3 font-mono text-sm">
					<span class="font-bold">{match.match}</span>
					<span class="text-muted-foreground"> @ {match.index}</span>
					{#if match.groups.length}
						<pre class="mt-1 whitespace-pre-wrap">{JSON.stringify(match.groups)}</pre>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<ToolFaq items={faqItems} />
