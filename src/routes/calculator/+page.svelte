<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { evaluateExpression, formatResult } from '$lib/utilities/calculator';

	let expression = $state('');
	let display = $state('0');
	let error = $state('');

	function append(chunk: string) {
		error = '';
		expression += chunk;
		display = expression || '0';
	}

	function clearAll() {
		expression = '';
		display = '0';
		error = '';
	}

	function backspace() {
		expression = expression.slice(0, -1);
		display = expression || '0';
		error = '';
	}

	function equals() {
		const result = evaluateExpression(expression);
		if (!result.ok) {
			error = result.error;
			return;
		}
		display = formatResult(result.value);
		expression = display;
		error = '';
	}

	const keys = [
		['AC', '⌫', '(', ')'],
		['7', '8', '9', '/'],
		['4', '5', '6', '*'],
		['1', '2', '3', '-'],
		['0', '.', '%', '+'],
		['^', '=']
	];

	function press(key: string) {
		if (key === 'AC') clearAll();
		else if (key === '⌫') backspace();
		else if (key === '=') equals();
		else append(key);
	}

	const faqItems = [
		{
			q: 'What operations are supported?',
			a: 'Addition, subtraction, multiplication, division, percent, exponents, and parentheses.'
		},
		{ q: 'Does it send expressions anywhere?', a: 'No. Evaluation runs locally in your browser.' }
	];
</script>

<svelte:head>
	<title>Online Calculator - iHATEWebP</title>
	<meta
		name="description"
		content="A free in-browser calculator for arithmetic, parentheses, percent, and exponents. No upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Calculator</h1>
	<p>Basic arithmetic with parentheses, percent, and exponents — all on-device.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto w-full max-w-xs space-y-3">
	<Input
		class="text-right font-mono text-xl"
		bind:value={expression}
		onkeydown={(e) => {
			if (e.key === 'Enter') {
				e.preventDefault();
				equals();
			}
		}}
		aria-label="Expression"
	/>
	<p class="text-right font-mono text-2xl font-bold" aria-live="polite">{display}</p>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}

	<div class="grid grid-cols-4 gap-2">
		{#each keys as row (row.join())}
			{#each row as key (key)}
				<Button
					class={key === '=' ? 'col-span-3' : ''}
					variant={key === '=' ? 'default' : 'outline'}
					onclick={() => press(key)}>{key}</Button
				>
			{/each}
		{/each}
	</div>
</div>

<ToolFaq items={faqItems} />
