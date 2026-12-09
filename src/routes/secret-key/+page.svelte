<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import { Button } from '$lib/components/ui/button';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { generateSecretKey, type SecretKeyFormats } from '$lib/security/secret-key';

	let key = $state<SecretKeyFormats>(generateSecretKey());

	function regenerate() {
		key = generateSecretKey();
	}
</script>

<svelte:head>
	<title>Generate a Secret API Key - iHATEWebP</title>
	<meta
		name="description"
		content="Create a random 256-bit secret key as hex, Base64, or Base64URL in your browser. No upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Secret Key Generator</h1>
	<p>Create a 256-bit key with crypto.getRandomValues, shown as hex, Base64, and Base64URL.</p>
</hgroup>

<br />
<Button onclick={regenerate}>Generate new key</Button>

<br />
<div class="mx-auto grid max-w-2xl gap-4 text-left">
	{#each [{ label: 'Hex', value: key.hex }, { label: 'Base64', value: key.base64 }, { label: 'Base64URL', value: key.base64url }] as row (row.label)}
		<div class="rounded-lg border p-3">
			<p class="mb-1 font-bold">{row.label}</p>
			<code class="block break-all text-sm">{row.value}</code>
			<div class="mt-2">
				<CopyTextButton text={row.value} />
			</div>
		</div>
	{/each}
</div>

<ToolOnPageExtras
	currentHref="/secret-key/"
	relatedHrefs={[
		'/password-generators/',
		'/hash-generator/',
		'/uuid-generator/',
		'/nanoid-generator/',
		'/jwt-inspector/'
	]}
	faqs={[
		{
			question: 'How is the key generated?',
			answer: 'With the Web Crypto API crypto.getRandomValues for strong randomness.'
		},
		{
			question: 'Do you store generated keys?',
			answer: 'No. Keys are created in your browser and never uploaded.'
		}
	]}
/>
