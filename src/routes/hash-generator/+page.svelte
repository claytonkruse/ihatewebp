<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select/index.js';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { hashText, hmacText, type HashAlgorithm } from '$lib/dev/hash';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';
	const ALGOS: HashAlgorithm[] = ['SHA-1', 'SHA-256', 'SHA-512'];

	let text = $state('hello');
	let secret = $state('');
	let algorithm = $state<HashAlgorithm>('SHA-256');
	let digest = $state('');
	let hmac = $state('');
	let error = $state('');

	$effect(() => {
		void text;
		void secret;
		void algorithm;
		(async () => {
			try {
				digest = await hashText(text, algorithm);
				hmac = secret ? await hmacText(text, secret, algorithm) : '';
				error = '';
			} catch (err) {
				error = err instanceof Error ? err.message : 'Hashing failed.';
			}
		})();
	});

	const faqItems = [
		{
			q: 'Which algorithms are supported?',
			a: 'SHA-1, SHA-256, SHA-512, plus HMAC variants when you provide a secret.'
		},
		{ q: 'Is input text uploaded?', a: 'No. Hashing uses Web Crypto in your browser.' }
	];
</script>

<svelte:head>
	<title>SHA Hash and HMAC Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Generate SHA-1, SHA-256, SHA-512 hashes and HMACs in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Hash Generator</h1>
	<p>Hash text with SHA-1, SHA-256, or SHA-512. Add a secret for HMAC when you need it.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-2xl flex-col gap-3 text-left">
	<Label for="hash-text">Text</Label>
	<textarea id="hash-text" class={ta} bind:value={text}></textarea>

	<Label>Algorithm</Label>
	<Select.Root type="single" bind:value={algorithm}>
		<Select.Trigger class="w-full">{algorithm}</Select.Trigger>
		<Select.Content>
			{#each ALGOS as algo (algo)}
				<Select.Item value={algo}>{algo}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>

	<Label for="hmac-secret">HMAC secret (optional)</Label>
	<Input id="hmac-secret" bind:value={secret} />

	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}

	<div class="rounded-lg border p-3">
		<p class="mb-1 font-bold">Hash</p>
		<code class="block break-all text-sm">{digest}</code>
		<div class="mt-2"><CopyTextButton text={digest} /></div>
	</div>

	{#if hmac}
		<div class="rounded-lg border p-3">
			<p class="mb-1 font-bold">HMAC</p>
			<code class="block break-all text-sm">{hmac}</code>
			<div class="mt-2"><CopyTextButton text={hmac} /></div>
		</div>
	{/if}
</div>

<ToolFaq items={faqItems} />
