<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select/index.js';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { generateUuids, type UuidVersion } from '$lib/dev/ids';

	let version = $state<UuidVersion>('v4');
	let count = $state(5);
	let values = $state(generateUuids(5, 'v4'));

	function regenerate() {
		values = generateUuids(count, version);
	}

	const faqItems = [
		{
			q: 'What is the difference between v4 and v7?',
			a: 'v4 is random; v7 is time-ordered, which can sort better in databases.'
		},
		{ q: 'Are UUIDs logged?', a: 'No. They are generated locally and never uploaded.' }
	];
</script>

<svelte:head>
	<title>UUID Generator v4 and v7 - iHATEWebP</title>
	<meta
		name="description"
		content="Generate UUID v4 (random) and v7 (time-ordered) identifiers in your browser. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">UUID Generator</h1>
	<p>Create UUID version 4 (random) or version 7 (time-ordered) identifiers.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-xl flex-col gap-3 text-left">
	<Label>Version</Label>
	<Select.Root type="single" bind:value={version}>
		<Select.Trigger class="w-full">{version}</Select.Trigger>
		<Select.Content>
			<Select.Item value="v4">v4</Select.Item>
			<Select.Item value="v7">v7</Select.Item>
		</Select.Content>
	</Select.Root>

	<Label for="uuid-count">Count</Label>
	<Input id="uuid-count" type="number" min="1" max="100" bind:value={count} />

	<Button onclick={regenerate}>Generate</Button>

	<ul class="grid gap-2">
		{#each values as value (value)}
			<li class="flex gap-2">
				<code class="flex-1 break-all rounded-lg border px-2 py-1 text-sm">{value}</code>
				<CopyTextButton text={value} label="Copy" />
			</li>
		{/each}
	</ul>
	<CopyTextButton text={values.join('\n')} label="Copy all" />
</div>

<ToolFaq items={faqItems} />
