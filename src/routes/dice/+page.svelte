<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { rollDice } from './roll';

	const SIDES = [4, 6, 8, 10, 12, 20, 100];

	let sides = $state(6);
	let count = $state(2);
	let results: number[] = $state([]);
	let total = $derived(results.reduce((sum, n) => sum + n, 0));

	function roll() {
		const n = Math.min(Math.max(Math.trunc(Number(count)) || 1, 1), 20);
		count = n;
		results = rollDice(n, sides);
	}
</script>

<svelte:head>
	<title>Dice Roller d4 to d100 - iHATEWebP</title>
	<meta
		name="description"
		content="Roll d4–d100 dice for tabletop games in your browser using secure randomness. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Dice Roller</h1>
	<p>Roll up to 20 dice at once, from d4 to d100, using your browser's secure random generator.</p>
</hgroup>

<br />
<h2 class="font-bold">Sides</h2>
<div class="flex flex-wrap justify-center gap-1">
	{#each SIDES as s (s)}
		<Button variant={s === sides ? 'default' : 'outline'} onclick={() => (sides = s)}>
			d{s}
		</Button>
	{/each}
</div>

<br />
<h2 class="font-bold">Number of Dice</h2>
<div class="flex justify-center gap-1">
	<Input type="number" min="1" max="20" bind:value={count} class="inline-block w-20" />
</div>

<br />
<Button class="gap-1" onclick={roll}>Roll {count}d{sides}</Button>

{#if results.length}
	<br />
	<ul class="flex flex-wrap justify-center gap-2">
		{#each results as result, i (i)}
			<li
				class="flex h-16 w-16 items-center justify-center rounded-lg border bg-secondary text-2xl font-bold"
			>
				{result}
			</li>
		{/each}
	</ul>

	<br />
	<p class="text-lg">
		Total: <span class="font-bold">{total}</span>
	</p>
{/if}

<ToolOnPageExtras
	currentHref="/dice/"
	faqs={[
		{
			question: 'Which dice are supported?',
			answer: 'd4, d6, d8, d10, d12, d20, and d100, up to 20 dice per roll.'
		},
		{
			question: 'Is randomness secure?',
			answer: "Yes. Rolls use the browser's cryptographically strong random number generator."
		}
	]}
/>
