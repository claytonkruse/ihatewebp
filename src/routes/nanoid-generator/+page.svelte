<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { generateNanoIds } from '$lib/dev/ids';

	let count = $state(5);
	let size = $state(21);
	let alphabet = $state('');
	let values = $state(generateNanoIds(5, 21));

	function regenerate() {
		values = generateNanoIds(count, size, alphabet.trim() || undefined);
	}

	const faqItems = [
		{
			q: 'Can I change the alphabet?',
			a: 'Yes. Use the default URL-friendly set or supply your own.'
		},
		{ q: 'Does generation leave my browser?', a: 'No. IDs are created on-device with no uploads.' }
	];
</script>

<svelte:head>
	<title>Nano ID Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Generate short, URL-friendly Nano IDs of any length in your browser. Free and private."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Nano ID Generator</h1>
	<p>Create compact URL-friendly IDs. Optionally override the alphabet and length.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-xl flex-col gap-3 text-left">
	<Label for="nano-count">Count</Label>
	<Input id="nano-count" type="number" min="1" max="100" bind:value={count} />

	<Label for="nano-size">Size</Label>
	<Input id="nano-size" type="number" min="1" max="128" bind:value={size} />

	<Label for="nano-alpha">Custom alphabet (optional)</Label>
	<Input id="nano-alpha" bind:value={alphabet} placeholder="0123456789ABCDEF" />

	<Button onclick={regenerate}>Generate</Button>

	<ul class="grid gap-2">
		{#each values as value (value)}
			<li class="flex gap-2">
				<code class="flex-1 break-all rounded-lg border px-2 py-1 text-sm">{value}</code>
				<CopyTextButton text={value} />
			</li>
		{/each}
	</ul>
	<CopyTextButton text={values.join('\n')} label="Copy all" />
</div>

<ToolFaq items={faqItems} />
