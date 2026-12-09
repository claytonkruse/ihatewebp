<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { inspectJwt, type JwtInspection } from '$lib/security/jwt';

	const ta =
		'dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full rounded-lg border bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:ring-3';

	let token = $state('');
	let parsed = $state<JwtInspection | null>(null);
	let error = $state('');

	$effect(() => {
		const value = token.trim();
		if (!value) {
			parsed = null;
			error = '';
			return;
		}
		try {
			parsed = inspectJwt(value);
			error = '';
		} catch (err) {
			parsed = null;
			error = err instanceof Error ? err.message : 'Could not decode the token.';
		}
	});

	const faqItems = [
		{
			q: 'Does this verify signatures?',
			a: 'No. It decodes and displays claims only — it does not validate signatures.'
		},
		{ q: 'Is my token uploaded?', a: 'No. Decoding happens locally in your browser.' }
	];
</script>

<svelte:head>
	<title>Decode a JWT Token - iHATEWebP</title>
	<meta
		name="description"
		content="Decode a JSON Web Token to inspect header, claims, and expiry in your browser. No upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">JWT Inspector</h1>
	<p>
		Decode a JSON Web Token and inspect its header, claims, and expiry. Signatures are not verified.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto flex max-w-3xl flex-col gap-3 text-left">
	<textarea class={ta} bind:value={token} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
	></textarea>

	{#if error}
		<p class="text-sm text-destructive" role="alert">{error}</p>
	{/if}

	{#if parsed}
		<p class="text-sm">
			{#if parsed.expired === true}
				<span class="text-destructive">Expired</span>
			{:else if parsed.expired === false}
				<span class="text-green-600 dark:text-green-400">Not expired</span>
			{:else}
				<span class="text-muted-foreground">No exp claim</span>
			{/if}
			{#if parsed.expiresAt}
				· expires {parsed.expiresAt.toISOString()}
			{/if}
			{#if parsed.issuedAt}
				· issued {parsed.issuedAt.toISOString()}
			{/if}
		</p>

		{#each [{ label: 'Header', value: JSON.stringify(parsed.header, null, 2) }, { label: 'Payload', value: JSON.stringify(parsed.payload, null, 2) }, { label: 'Signature', value: parsed.signature }] as block (block.label)}
			<div class="rounded-lg border p-3">
				<p class="mb-1 font-bold">{block.label}</p>
				<pre class="overflow-x-auto text-sm whitespace-pre-wrap">{block.value}</pre>
				<div class="mt-2"><CopyTextButton text={block.value} /></div>
			</div>
		{/each}
	{/if}
</div>

<ToolFaq items={faqItems} />
