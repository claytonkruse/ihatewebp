<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import * as Tabs from '$lib/components/ui/tabs/index.js';

	let { children } = $props();

	const types = [
		{
			href: '/password-generators/passphrase/',
			label: 'Passphrase',
			title: 'Passphrase Generator - iHATEWebP',
			description:
				'Generate strong passphrases from random words in your browser. Free, private, no upload.'
		},
		{
			href: '/password-generators/passcode/',
			label: 'Passcode',
			title: 'Passcode Generator - iHATEWebP',
			description:
				'Generate random passcodes with crypto.getRandomValues in your browser. Free, no upload.'
		},
		{
			href: '/password-generators/pin/',
			label: 'PIN',
			title: 'PIN Generator - iHATEWebP',
			description: 'Generate random numeric PINs in your browser. Free, private, and no upload.'
		}
	];

	const active = $derived(types.find((type) => type.href === page.url.pathname) ?? types[0]);
</script>

<svelte:head>
	<title>{active.title}</title>
	<meta name="description" content={active.description} />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Password Generator</h1>
	<p>
		Create passphrases, passcodes, or PINs with your browser's secure randomness — pick a tab to get
		started.
	</p>
</hgroup>

<div class="m-auto mt-10 max-w-sm">
	<Tabs.Root value={page.url.pathname} onValueChange={(href) => goto(href)}>
		<Tabs.List>
			{#each types as type (type.href)}
				<Tabs.Trigger value={type.href}>{type.label}</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</Tabs.Root>

	<div class="mt-4">
		{@render children()}
	</div>
</div>

<ToolOnPageExtras
	currentHref="/password-generators/"
	relatedHrefs={[
		'/secret-key/',
		'/hash-generator/',
		'/uuid-generator/',
		'/nanoid-generator/',
		'/qr-generator/',
		'/dice/'
	]}
	faqs={[
		{
			question: 'Which password type should I use?',
			answer:
				'Passphrases are memorable word sequences; passcodes are random character strings; PINs are numeric-only.'
		},
		{
			question: 'Are passwords uploaded?',
			answer: 'No. Generation uses Web Crypto in your browser and nothing is sent to a server.'
		},
		{
			question: 'Is the randomness secure?',
			answer: 'Yes. Values come from crypto.getRandomValues rather than Math.random.'
		}
	]}
/>
