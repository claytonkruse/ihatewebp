<script lang="ts">
	import ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Label } from '$lib/components/ui/label';
	import {
		chartPoints,
		cleanCsv,
		isMostlyNumeric,
		parseCsv,
		sortCsv,
		type CsvTable,
		type SortDirection
	} from '$lib/data/csv';

	let files: FileList | undefined = $state();
	let table: CsvTable | null = $state(null);
	let error = $state('');
	let sortCol = $state(0);
	let sortDir = $state<SortDirection>('asc');
	let valueCol = $state(0);
	let labelCol = $state(-1);

	async function load() {
		error = '';
		table = null;
		if (!files?.length) return;
		try {
			const text = await files[0].text();
			table = cleanCsv(parseCsv(text));
			if (!table.headers.length) {
				error = 'No columns found in that CSV.';
				table = null;
				return;
			}
			sortCol = 0;
			const numeric = table.headers.findIndex((_, i) => isMostlyNumeric(table!, i));
			valueCol = numeric >= 0 ? numeric : 0;
			labelCol = numeric === 0 ? (table.headers.length > 1 ? 1 : -1) : 0;
		} catch {
			error = 'Could not read that file.';
		}
	}

	function clean() {
		if (!table) return;
		table = cleanCsv(table);
	}

	function sortBy(col: number) {
		if (!table) return;
		if (sortCol === col) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		else {
			sortCol = col;
			sortDir = 'asc';
		}
		table = sortCsv(table, sortCol, sortDir);
	}

	const points = $derived(
		table ? chartPoints(table, valueCol, labelCol < 0 ? null : labelCol) : []
	);
	const maxAbs = $derived(Math.max(...points.map((p) => Math.abs(p.value)), 1));
</script>

<svelte:head>
	<title>CSV Viewer and Chart Tool - iHATEWebP</title>
	<meta
		name="description"
		content="Open a CSV to sort, clean empty rows, and chart numbers in your browser. Free, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">CSV Viewer</h1>
	<p class:hidden={!!table}>Sort columns, clean empty rows, and chart numeric data from a CSV.</p>
</hgroup>

<br />
<FileSelector bind:files accept=".csv,text/csv,text/plain" onchange={load} />

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if table}
	<br />
	<div class="flex flex-wrap justify-center gap-2">
		<Button variant="outline" onclick={clean}>Clean empty rows</Button>
		<Button
			variant="outline"
			onclick={() => {
				table = null;
				files = undefined;
			}}>Clear</Button
		>
	</div>

	<br />
	<div class="mx-auto max-w-5xl overflow-x-auto rounded border text-left">
		<table class="w-full min-w-max border-collapse text-sm">
			<thead class="bg-muted">
				<tr>
					{#each table.headers as header, i (i)}
						<th class="border-b px-2 py-1 font-semibold">
							<button type="button" class="hover:underline" onclick={() => sortBy(i)}>
								{header}
								{#if sortCol === i}{sortDir === 'asc' ? ' ↑' : ' ↓'}{/if}
							</button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each table.rows as row, ri (ri)}
					<tr class="odd:bg-background even:bg-muted/40">
						{#each row as cell, ci (ci)}
							<td class="border-b px-2 py-1 whitespace-nowrap">{cell}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="mt-2 text-sm text-muted-foreground">{table.rows.length} rows</p>

	<br />
	<h2 class="text-xl font-bold">Chart</h2>
	<div class="mx-auto flex max-w-md flex-wrap justify-center gap-4 text-left">
		<div>
			<Label for="value-col">Value column</Label>
			<select
				id="value-col"
				class="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm"
				bind:value={valueCol}
			>
				{#each table.headers as header, i (i)}
					<option value={i}>{header}</option>
				{/each}
			</select>
		</div>
		<div>
			<Label for="label-col">Label column</Label>
			<select
				id="label-col"
				class="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm"
				bind:value={labelCol}
			>
				<option value={-1}>Row number</option>
				{#each table.headers as header, i (i)}
					<option value={i}>{header}</option>
				{/each}
			</select>
		</div>
	</div>

	{#if points.length}
		<ul class="mx-auto mt-4 max-w-lg space-y-1 text-left">
			{#each points as point (point.label + String(point.value))}
				<li class="flex items-center gap-2 text-sm">
					<span class="w-24 truncate text-muted-foreground" title={point.label}>{point.label}</span>
					<div class="h-4 flex-1 rounded bg-muted">
						<div
							class="h-4 rounded bg-primary"
							style:width={`${(Math.abs(point.value) / maxAbs) * 100}%`}
						></div>
					</div>
					<span class="w-16 text-right font-mono">{point.value}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-2 text-muted-foreground">No numeric values in the selected column.</p>
	{/if}
{/if}

<ToolOnPageExtras
	currentHref="/csv-viewer/"
	relatedHrefs={[
		'/json-viewer/',
		'/json-formatter/',
		'/yaml-formatter/',
		'/text-cleaner/',
		'/extract-contacts/'
	]}
	faqs={[
		{
			question: 'Can I chart columns?',
			answer: 'Yes. Numeric columns can be charted after the file is parsed locally.'
		},
		{
			question: 'Is my spreadsheet uploaded?',
			answer: 'No. The CSV is read in your browser and never sent to a server.'
		}
	]}
/>
