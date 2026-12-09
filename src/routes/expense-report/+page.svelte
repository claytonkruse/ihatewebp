<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		buildExpenseReportPdf,
		formatMoney,
		sumExpenses,
		type ExpenseRow
	} from '$lib/pdf/business';
	import { downloadBytes } from '$lib/pdf/download';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

	let title = $state('Expense Report');
	let employeeName = $state('');
	let department = $state('');
	let periodStart = $state('');
	let periodEnd = $state('');
	let currency = $state('USD');
	let notes = $state('');
	let expenses: ExpenseRow[] = $state([
		{ date: new Date().toISOString().slice(0, 10), category: '', description: '', amount: 0 }
	]);
	let working = $state(false);
	let error = $state('');

	let total = $derived(sumExpenses(expenses));

	function addRow() {
		expenses = [
			...expenses,
			{ date: new Date().toISOString().slice(0, 10), category: '', description: '', amount: 0 }
		];
	}

	function removeRow(index: number) {
		expenses = expenses.filter((_, i) => i !== index);
	}

	async function run() {
		working = true;
		error = '';
		try {
			const bytes = await buildExpenseReportPdf({
				title,
				employeeName,
				department,
				periodStart,
				periodEnd,
				currency,
				expenses,
				notes
			});
			downloadBytes(bytes, 'expense-report.pdf');
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not build the expense report.';
		} finally {
			working = false;
		}
	}

	const faqItems = [
		{
			q: 'Is my expense data saved online?',
			a: 'No. The report PDF is generated locally in your browser.'
		},
		{
			q: 'Can I add many rows?',
			a: 'Yes. Add expense lines and the total updates before you download.'
		},
		{
			q: 'Who is this for?',
			a: 'Quick personal or small-business reimbursement PDFs without a spreadsheet.'
		}
	];
</script>

<svelte:head>
	<title>Expense Report PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Build an expense report PDF in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Expense Report PDF</h1>
	<p>List expenses, totals, and notes, then download a PDF report for reimbursement.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<div class="mx-auto mt-6 max-w-3xl space-y-4 text-left">
	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<Label for="title">Title</Label>
			<Input id="title" class="mt-1" bind:value={title} />
		</div>
		<div>
			<Label for="employee">Employee</Label>
			<Input id="employee" class="mt-1" bind:value={employeeName} />
		</div>
		<div>
			<Label for="dept">Department</Label>
			<Input id="dept" class="mt-1" bind:value={department} />
		</div>
		<div>
			<Label for="currency">Currency</Label>
			<Input id="currency" class="mt-1" bind:value={currency} />
		</div>
		<div>
			<Label for="start">Period start</Label>
			<Input id="start" class="mt-1" type="date" bind:value={periodStart} />
		</div>
		<div>
			<Label for="end">Period end</Label>
			<Input id="end" class="mt-1" type="date" bind:value={periodEnd} />
		</div>
	</div>

	<div>
		<h2 class="font-bold">Expenses</h2>
		{#each expenses as row, index (index)}
			<div class="mt-2 grid grid-cols-12 items-end gap-2">
				<div class="col-span-2">
					{#if index === 0}<Label>Date</Label>{/if}
					<Input class="mt-1" type="date" bind:value={row.date} />
				</div>
				<div class="col-span-2">
					{#if index === 0}<Label>Category</Label>{/if}
					<Input class="mt-1" bind:value={row.category} />
				</div>
				<div class="col-span-4">
					{#if index === 0}<Label>Description</Label>{/if}
					<Input class="mt-1" bind:value={row.description} />
				</div>
				<div class="col-span-2">
					{#if index === 0}<Label>Amount</Label>{/if}
					<Input class="mt-1" type="number" min="0" step="0.01" bind:value={row.amount} />
				</div>
				<div class="col-span-2">
					<Button
						variant="outline"
						class="w-full"
						onclick={() => removeRow(index)}
						disabled={expenses.length === 1}>Remove</Button
					>
				</div>
			</div>
		{/each}
		<Button variant="outline" class="mt-2" onclick={addRow}>Add expense</Button>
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
		<SaveButton
			label="Save Expense Report PDF"
			busy={working}
			busyLabel="Building..."
			onsave={run}
		/>
	</div>

	{#if error}
		<p class="text-center text-destructive">{error}</p>
	{/if}
</div>

<ToolFaq items={faqItems} />
