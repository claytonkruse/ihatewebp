<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import * as Tabs from '$lib/components/ui/tabs/index.js';

	let { children } = $props();

	const types = [
		{ href: '/password-generators/passphrase/', label: 'Passphrase' },
		{ href: '/password-generators/passcode/', label: 'Passcode' },
		{ href: '/password-generators/pin/', label: 'PIN' }
	];
</script>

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
