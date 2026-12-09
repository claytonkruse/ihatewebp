<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { buildReceiptPdf, formatMoney, sumLines, type LineItem } from '$lib/pdf/business';
	import { downloadBytes } from '$lib/pdf/download';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let businessName = $state('');
	let businessAddress = $state('');
	let receiptNumber = $state('R-001');
	let date = $state(new Date().toISOString().slice(0, 10));
	let customerName = $state('');
	let paymentMethod = $state('Card');
	let notes = $state('');
	let currency = $state('USD');
	let items: LineItem[] = $state([{ description: '', quantity: 1, unitPrice: 0 }]);
	let working = $state(false);
	let error = $state('');

	let total = $derived(sumLines(items));

	function addItem() {
		items = [...items, { description: '', quantity: 1, unitPrice: 0 }];
	}

	function removeItem(index: number) {
		items = items.filter((_, i) => i !== index);
	}

	async function run() {
		working = true;
		error = '';
		try {
			const bytes = await buildReceiptPdf({
				businessName,
				businessAddress,
				receiptNumber,
				date,
				customerName,
				paymentMethod,
				notes,
				currency,
				items
			});
			downloadBytes(bytes, `${receiptNumber || 'receipt'}.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not build the receipt.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{ q: 'Do receipts upload anywhere?', a: 'No. Generation stays on your device.' },
		{ q: 'What can I include?', a: 'Business info, items, totals, and notes for the PDF.' },
		{
			q: 'Is this for tax filing?',
			a: 'It produces a simple receipt PDF; check local rules for official records.'
		}
	];
</script>

<svelte:head>
	<title>Receipt Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Create a simple receipt PDF in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Receipt Generator</h1>
	<p>Enter business and sale details, then download a clean PDF receipt.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<div class="mx-auto mt-6 max-w-2xl space-y-4 text-left">
	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<Label for="biz">Business name</Label>
			<Input id="biz" class="mt-1" bind:value={businessName} />
			<textarea
				class="border-input bg-background mt-2 w-full rounded-lg border p-2 text-sm"
				rows="2"
				placeholder="Address"
				bind:value={businessAddress}></textarea>
		</div>
		<div class="space-y-3">
			<div>
				<Label for="rnum">Receipt #</Label>
				<Input id="rnum" class="mt-1" bind:value={receiptNumber} />
			</div>
			<div>
				<Label for="date">Date</Label>
				<Input id="date" class="mt-1" type="date" bind:value={date} />
			</div>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div>
			<Label for="customer">Customer</Label>
			<Input id="customer" class="mt-1" bind:value={customerName} />
		</div>
		<div>
			<Label for="pay">Payment method</Label>
			<Input id="pay" class="mt-1" bind:value={paymentMethod} />
		</div>
		<div>
			<Label for="currency">Currency</Label>
			<Input id="currency" class="mt-1" bind:value={currency} />
		</div>
	</div>

	<div>
		<h2 class="font-bold">Items</h2>
		{#each items as item, index (index)}
			<div class="mt-2 grid grid-cols-12 items-end gap-2">
				<div class="col-span-5">
					{#if index === 0}<Label>Description</Label>{/if}
					<Input class="mt-1" bind:value={item.description} />
				</div>
				<div class="col-span-2">
					{#if index === 0}<Label>Qty</Label>{/if}
					<Input class="mt-1" type="number" min="0" step="1" bind:value={item.quantity} />
				</div>
				<div class="col-span-3">
					{#if index === 0}<Label>Unit price</Label>{/if}
					<Input class="mt-1" type="number" min="0" step="0.01" bind:value={item.unitPrice} />
				</div>
				<div class="col-span-2">
					<Button
						variant="outline"
						class="w-full"
						onclick={() => removeItem(index)}
						disabled={items.length === 1}>Remove</Button
					>
				</div>
			</div>
		{/each}
		<Button variant="outline" class="mt-2" onclick={addItem}>Add item</Button>
		<p class="mt-2 font-medium">Total: {formatMoney(total, currency)}</p>
	</div>

	<div>
		<Label for="notes">Notes</Label>
		<textarea
			id="notes"
			class="border-input bg-background mt-1 w-full rounded-lg border p-2 text-sm"
			rows="2"
			bind:value={notes}></textarea>
	</div>

	<div class="text-center">
		<SaveButton label="Save Receipt PDF" busy={working} busyLabel="Building..." onsave={run} />
	</div>

	{#if error}
		<p class="text-center text-destructive">{error}</p>
	{/if}
</div>

<ToolFaq items={faqItems} />
