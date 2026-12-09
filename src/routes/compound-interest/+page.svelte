<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		calculateCompoundInterest,
		formatMoney,
		type Compounding
	} from '$lib/utilities/compoundInterest';

	let principal = $state(10000);
	let rate = $state(5);
	let years = $state(10);
	let compounding = $state<Compounding>('monthly');
	let contribution = $state(0);

	const result = $derived(
		calculateCompoundInterest({
			principal: Number(principal),
			annualRatePercent: Number(rate),
			years: Number(years),
			compounding,
			contributionPerPeriod: Number(contribution)
		})
	);

	const options: { id: Compounding; label: string }[] = [
		{ id: 'annually', label: 'Annually' },
		{ id: 'semiannually', label: 'Semiannually' },
		{ id: 'quarterly', label: 'Quarterly' },
		{ id: 'monthly', label: 'Monthly' },
		{ id: 'daily', label: 'Daily' }
	];

	const faqItems = [
		{
			q: 'What inputs do I need?',
			a: 'Principal, interest rate, compounding frequency, and time horizon.'
		},
		{
			q: 'Are my numbers stored?',
			a: 'No. Calculations stay in your browser and are not uploaded.'
		}
	];
</script>

<svelte:head>
	<title>Compound Interest Calculator - iHATEWebP</title>
	<meta
		name="description"
		content="Project savings growth from principal, rate, and compounding in your browser. Free, private."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Compound Interest Calculator</h1>
	<p>Project growth from a principal, rate, and compounding schedule.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto max-w-md space-y-4 text-left">
	<div>
		<Label for="principal">Principal</Label>
		<Input id="principal" type="number" min="0" step="any" bind:value={principal} />
	</div>
	<div>
		<Label for="rate">Annual rate (%)</Label>
		<Input id="rate" type="number" step="any" bind:value={rate} />
	</div>
	<div>
		<Label for="years">Years</Label>
		<Input id="years" type="number" min="0" step="any" bind:value={years} />
	</div>
	<div>
		<Label for="compounding">Compounding</Label>
		<select
			id="compounding"
			class="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm"
			bind:value={compounding}
		>
			{#each options as opt (opt.id)}
				<option value={opt.id}>{opt.label}</option>
			{/each}
		</select>
	</div>
	<div>
		<Label for="contribution">Contribution per period (optional)</Label>
		<Input id="contribution" type="number" step="any" bind:value={contribution} />
	</div>

	{#if result}
		<ul class="space-y-2 rounded border p-4">
			<li class="flex justify-between">
				<span>Future value</span>
				<strong>{formatMoney(result.futureValue)}</strong>
			</li>
			<li class="flex justify-between">
				<span>Total contributions</span>
				<span>{formatMoney(result.totalContributions)}</span>
			</li>
			<li class="flex justify-between">
				<span>Interest earned</span>
				<span>{formatMoney(result.interestEarned)}</span>
			</li>
			<li class="flex justify-between text-sm text-muted-foreground">
				<span>Periods</span>
				<span>{result.periods}</span>
			</li>
		</ul>
	{:else}
		<p class="text-destructive">Enter valid non-negative numbers.</p>
	{/if}
</div>

<ToolFaq items={faqItems} />
