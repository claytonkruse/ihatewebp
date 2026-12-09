<script lang="ts">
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
				'Generate strong passphrases from random words in your browser. Free, private, and no uploads.'
		},
		{
			href: '/password-generators/passcode/',
			label: 'Passcode',
			title: 'Passcode Generator - iHATEWebP',
			description:
				'Generate random passcodes in your browser with crypto.getRandomValues. Free and private.'
		},
		{
			href: '/password-generators/pin/',
			label: 'PIN',
			title: 'PIN Generator - iHATEWebP',
			description: 'Generate random PINs in your browser. Free, private, and no uploads.'
		}
	];

	const active = $derived(types.find((type) => type.href === page.url.pathname) ?? types[0]);
</script>

<svelte:head>
	<title>{active.title}</title>
	<meta name="description" content={active.description} />
</svelte:head>

<h1>Password Generator</h1>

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
