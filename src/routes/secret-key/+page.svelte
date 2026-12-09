<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import CopyTextButton from '$lib/components/CopyTextButton.svelte';
	import { generateSecretKey, type SecretKeyFormats } from '$lib/security/secret-key';

	let key = $state<SecretKeyFormats>(generateSecretKey());

	function regenerate() {
		key = generateSecretKey();
	}
</script>

<svelte:head>
	<title>Secret Key Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Generate a random 256-bit secret key in hex, Base64, and Base64URL."
	/>
	<meta name="keywords" content="secret,key,generator,hex,base64,crypto" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Secret Key Generator</h1>
	<p>Create a 256-bit key with <code>crypto.getRandomValues</code>. Shown as hex, Base64, and Base64URL.</p>
</hgroup>

<br />
<Button onclick={regenerate}>Generate new key</Button>

<br />
<div class="mx-auto grid max-w-2xl gap-4 text-left">
	{#each [
		{ label: 'Hex', value: key.hex },
		{ label: 'Base64', value: key.base64 },
		{ label: 'Base64URL', value: key.base64url }
	] as row (row.label)}
		<div class="rounded-lg border p-3">
			<p class="mb-1 font-bold">{row.label}</p>
			<code class="block break-all text-sm">{row.value}</code>
			<div class="mt-2">
				<CopyTextButton text={row.value} />
			</div>
		</div>
	{/each}
</div>
