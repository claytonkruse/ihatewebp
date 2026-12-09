<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { buildInvoicePdf, formatMoney, sumLines, type LineItem } from '$lib/pdf/business';
	import { downloadBytes } from '$lib/pdf/download';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let fromName = $state('');
	let fromAddress = $state('');
	let toName = $state('');
	let toAddress = $state('');
	let invoiceNumber = $state('INV-001');
	let issueDate = $state(new Date().toISOString().slice(0, 10));
	let dueDate = $state('');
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
			const bytes = await buildInvoicePdf({
				fromName,
				fromAddress,
				toName,
				toAddress,
				invoiceNumber,
				issueDate,
				dueDate,
				notes,
				currency,
				items
			});
			downloadBytes(bytes, `${invoiceNumber || 'invoice'}.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not build the invoice.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'Is any invoice data stored?',
			a: 'No. The PDF is built in your browser from the form fields.'
		},
		{
			q: 'Can I add multiple line items?',
			a: 'Yes. Add or remove rows before generating the PDF.'
		},
		{
			q: 'What currency formats work?',
			a: 'Enter a currency code; totals are formatted for the PDF.'
		}
	];
</script>

<svelte:head>
	<title>Invoice Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Create a simple invoice PDF in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Invoice Generator</h1>
	<p>Fill in bill-from, bill-to, line items, and dates, then download a PDF invoice.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<div class="mx-auto mt-6 max-w-2xl space-y-4 text-left">
	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<Label for="from">From</Label>
			<Input id="from" class="mt-1" bind:value={fromName} placeholder="Your business" />
			<textarea
				class="border-input bg-background mt-2 w-full rounded-lg border p-2 text-sm"
				rows="2"
				placeholder="Address"
				bind:value={fromAddress}></textarea>
		</div>
		<div>
			<Label for="to">Bill to</Label>
			<Input id="to" class="mt-1" bind:value={toName} placeholder="Client name" />
			<textarea
				class="border-input bg-background mt-2 w-full rounded-lg border p-2 text-sm"
				rows="2"
				placeholder="Address"
				bind:value={toAddress}></textarea>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div>
			<Label for="num">Invoice #</Label>
			<Input id="num" class="mt-1" bind:value={invoiceNumber} />
		</div>
		<div>
			<Label for="issue">Issue date</Label>
			<Input id="issue" class="mt-1" type="date" bind:value={issueDate} />
		</div>
		<div>
			<Label for="due">Due date</Label>
			<Input id="due" class="mt-1" type="date" bind:value={dueDate} />
		</div>
	</div>

	<div>
		<Label for="currency">Currency</Label>
		<Input id="currency" class="mt-1 max-w-[8rem]" bind:value={currency} />
	</div>

	<div>
		<h2 class="font-bold">Line items</h2>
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
			rows="3"
			bind:value={notes}></textarea>
	</div>

	<div class="text-center">
		<SaveButton label="Save Invoice PDF" busy={working} busyLabel="Building..." onsave={run} />
	</div>

	{#if error}
		<p class="text-center text-destructive">{error}</p>
	{/if}
</div>

<ToolFaq items={faqItems} />
