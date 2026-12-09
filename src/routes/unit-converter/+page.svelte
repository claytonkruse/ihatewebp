<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		UNIT_CATEGORIES,
		convertUnit,
		formatUnitValue,
		type UnitCategory
	} from '$lib/utilities/units';

	const categories = Object.entries(UNIT_CATEGORIES) as [
		UnitCategory,
		(typeof UNIT_CATEGORIES)[UnitCategory]
	][];

	let category = $state<UnitCategory>('length');
	let fromId = $state('m');
	let toId = $state('ft');
	let amount = $state(1);

	$effect(() => {
		const units = UNIT_CATEGORIES[category].units;
		if (!units.some((u) => u.id === fromId)) fromId = units[0].id;
		if (!units.some((u) => u.id === toId)) toId = units[1]?.id ?? units[0].id;
	});

	const result = $derived(convertUnit(Number(amount), fromId, toId, category));
	const units = $derived(UNIT_CATEGORIES[category].units);

	function swap() {
		const f = fromId;
		fromId = toId;
		toId = f;
	}

	const faqItems = [
		{
			q: 'Which unit types are included?',
			a: 'Common length, mass, temperature, volume, and related everyday units.'
		},
		{
			q: 'Is conversion done online on a server?',
			a: 'No. All math runs in your browser with nothing uploaded.'
		}
	];
</script>

<svelte:head>
	<title>Unit Converter - iHATEWebP</title>
	<meta
		name="description"
		content="Convert length, mass, temperature, volume, and more in your browser. Free and private."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Unit Converter</h1>
	<p>Convert common units for length, mass, temperature, volume, and more.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto max-w-md space-y-4 text-left">
	<div>
		<Label for="category">Category</Label>
		<select
			id="category"
			class="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm"
			bind:value={category}
		>
			{#each categories as [id, meta] (id)}
				<option value={id}>{meta.label}</option>
			{/each}
		</select>
	</div>

	<div>
		<Label for="amount">Value</Label>
		<Input id="amount" type="number" step="any" bind:value={amount} />
	</div>

	<div class="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
		<div>
			<Label for="from">From</Label>
			<select
				id="from"
				class="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm"
				bind:value={fromId}
			>
				{#each units as u (u.id)}
					<option value={u.id}>{u.label}</option>
				{/each}
			</select>
		</div>
		<button
			type="button"
			class="mb-1 rounded border px-2 py-1 text-sm hover:bg-muted"
			onclick={swap}
			aria-label="Swap units">⇄</button
		>
		<div>
			<Label for="to">To</Label>
			<select
				id="to"
				class="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm"
				bind:value={toId}
			>
				{#each units as u (u.id)}
					<option value={u.id}>{u.label}</option>
				{/each}
			</select>
		</div>
	</div>

	<p class="text-center text-2xl font-bold">
		{formatUnitValue(Number(amount))}
		{units.find((u) => u.id === fromId)?.label ?? ''}
		=
		{result === null ? '—' : formatUnitValue(result)}
		{units.find((u) => u.id === toId)?.label ?? ''}
	</p>
</div>

<ToolFaq items={faqItems} />
