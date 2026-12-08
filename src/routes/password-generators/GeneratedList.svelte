<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';

	let {
		values,
		onRegenerate
	}: {
		values: string[];
		onRegenerate: () => void;
	} = $props();

	async function copy(text: string) {
		await navigator.clipboard.writeText(text);
	}
</script>

<div class="grid gap-1">
	{#each values as value, i (i)}
		<div class="flex gap-1">
			<Input {value} readonly />
			<Button onclick={() => copy(value)}>Copy</Button>
		</div>
	{/each}
	<div class="flex gap-1">
		<Button onclick={onRegenerate}>&#8635;</Button>
		{#if values.length > 1}
			<Button onclick={() => copy(values.join('\n'))}>Copy All</Button>
		{/if}
	</div>
</div>
