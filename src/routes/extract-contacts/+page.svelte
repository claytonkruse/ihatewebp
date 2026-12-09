<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { extractContacts } from '$lib/text/extract';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-40 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let input = $state(
		'Reach us at hello@ihatewebp.com or support@example.org.\nAlso see https://ihatewebp.com/ and www.example.com/docs.'
	);
	let result = $derived(extractContacts(input));

	const faqItems = [
		{ q: 'Are results unique?', a: 'Yes. Duplicates are removed so you get a clean list.' },
		{ q: 'Is pasted text uploaded?', a: 'No. Extraction runs entirely in your browser.' }
	];
</script>

<svelte:head>
	<title>Extract Emails and URLs from Text - iHATEWebP</title>
	<meta
		name="description"
		content="Pull unique emails and URLs out of pasted text in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Extract URLs and Emails</h1>
	<p>Find unique email addresses and URLs in pasted text and copy what you need.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<textarea class={ta} bind:value={input}></textarea>

	<section class="rounded-lg border p-3">
		<p class="mb-2 font-bold">Emails ({result.emails.length})</p>
		{#if result.emails.length}
			<ul class="mb-2 grid gap-1 font-mono text-sm">
				{#each result.emails as email (email)}
					<li>{email}</li>
				{/each}
			</ul>
			<CopyTextButton text={result.emails.join('\n')} label="Copy emails" />
		{:else}
			<p class="text-sm text-muted-foreground">None found.</p>
		{/if}
	</section>

	<section class="rounded-lg border p-3">
		<p class="mb-2 font-bold">URLs ({result.urls.length})</p>
		{#if result.urls.length}
			<ul class="mb-2 grid gap-1 font-mono text-sm">
				{#each result.urls as url (url)}
					<li>{url}</li>
				{/each}
			</ul>
			<CopyTextButton text={result.urls.join('\n')} label="Copy URLs" />
		{:else}
			<p class="text-sm text-muted-foreground">None found.</p>
		{/if}
	</section>
</div>

<ToolFaq items={faqItems} />
