<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Label } from '$lib/components/ui/label';
	import { Switch } from '$lib/components/ui/switch';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { redactText } from '$lib/security/redact';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-40 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state('Contact jane@example.com or +1 555-123-4567. Card 4539 1488 0343 6467.');
	let emails = $state(true);
	let phones = $state(true);
	let cards = $state(true);

	let result = $derived(redactText(input, { emails, phones, cards }));

	const faqItems = [
		{
			q: 'What can be redacted?',
			a: 'Toggle emails, phone numbers, and payment card numbers independently.'
		},
		{ q: 'Is pasted text uploaded?', a: 'No. Redaction runs entirely in your browser.' }
	];
</script>

<svelte:head>
	<title>Redact Emails Phones Cards - iHATEWebP</title>
	<meta
		name="description"
		content="Hide emails, phone numbers, and card numbers in pasted text in your browser. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Text Redactor</h1>
	<p>Paste text and hide emails, phone numbers, and card numbers before you share it.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<div class="flex flex-wrap gap-4">
		<Label class="flex items-center gap-2 font-normal">
			<Switch bind:checked={emails} /> Emails
		</Label>
		<Label class="flex items-center gap-2 font-normal">
			<Switch bind:checked={phones} /> Phones
		</Label>
		<Label class="flex items-center gap-2 font-normal">
			<Switch bind:checked={cards} /> Cards
		</Label>
	</div>

	<textarea class={ta} bind:value={input}></textarea>

	<p class="text-sm text-muted-foreground">
		Redacted {result.counts.emails} email(s), {result.counts.phones} phone(s),
		{result.counts.cards} card(s).
	</p>

	<textarea class={ta} readonly value={result.text}></textarea>
	<CopyTextButton text={result.text} />
</div>

<ToolFaq items={faqItems} />
