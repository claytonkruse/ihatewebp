<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';

	let {
		values,
		onRegenerate,
		above,
		text
	}: {
		values: string[];
		onRegenerate: () => void;
		// Optional content shown above each value, such as word buttons.
		above?: Snippet<[number]>;
		// Optional replacement for the read-only input that shows each value.
		text?: Snippet<[number]>;
	} = $props();

	async function copy(text: string) {
		await navigator.clipboard.writeText(text);
	}
</script>

<div class="grid gap-1">
	<div class="flex gap-1">
		<Button onclick={onRegenerate}>&#8635;</Button>
		{#if values.length > 1}
			<Button onclick={() => copy(values.join('\n'))}>Copy All</Button>
		{/if}
	</div>
	{#each values as value, i (i)}
		{#if above}
			{@render above(i)}
		{/if}
		<div class="flex gap-1">
			{#if text}
				{@render text(i)}
			{:else}
				<Input {value} readonly />
			{/if}
			<Button onclick={() => copy(value)}>Copy</Button>
		</div>
	{/each}
</div>
