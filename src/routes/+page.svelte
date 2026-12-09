<script lang="ts">
	import { goto } from '$app/navigation';
	import Button from '$lib/components/ui/button/button.svelte';
	import Wordmark from '$lib/components/Wordmark.svelte';
	import ToolCard from '$lib/components/ToolCard.svelte';
	import { CATEGORIES, TOOLS, searchTools, toolForPath, type CategoryId } from '$lib/toolRegistry';
	import { detectFileTypeFromFile } from '$lib/fileType';
	import Upload from '@lucide/svelte/icons/upload';
	import SearchIcon from '@lucide/svelte/icons/search';
	import FileIcon from '@lucide/svelte/icons/file';
	import X from '@lucide/svelte/icons/x';
	import { toolsForDetectedType, type ToolOption } from '$lib/dropRouter';
	import { stashFile } from '$lib/pendingFile';

	let dropActive = $state(false);
	let dragDepth = 0;
	let query = $state('');
	let category = $state<CategoryId | 'all'>('all');
	let searchInput: HTMLInputElement | undefined = $state();

	const sections = $derived(
		query.trim()
			? [{ id: 'results', name: 'Results', tools: searchTools(query) }]
			: CATEGORIES.filter((c) => category === 'all' || c.id === category).map((c) => ({
					id: c.id,
					name: c.name,
					tools: TOOLS.filter((t) => t.category === c.id)
				}))
	);
	const resultCount = $derived(sections.reduce((n, s) => n + s.tools.length, 0));
	let dropError = $state('');
	let chooser: { file: File; label: string; tools: ToolOption[] } | undefined = $state();
	let dropInput: HTMLInputElement | undefined = $state();

	async function routeDroppedFile(file: File) {
		dropError = '';
		chooser = undefined;
		try {
			const detected = await detectFileTypeFromFile(file);
			const tools = toolsForDetectedType(detected);
			const label = detected?.label ?? 'Unknown file';

			if (tools.length === 1) {
				stashFile(file);
				await goto(tools[0].href);
				return;
			}

			chooser = { file, label, tools };
		} catch (err) {
			dropError = err instanceof Error ? err.message : 'Could not read that file.';
		}
	}

	function openTool(tool: ToolOption) {
		if (!chooser) return;
		stashFile(chooser.file);
		const href = tool.href;
		chooser = undefined;
		goto(href);
	}

	const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files') ?? false;

	function ondragenter(e: DragEvent) {
		if (!hasFiles(e)) return;
		e.preventDefault();
		dragDepth++;
		dropActive = true;
	}

	function ondragleave(e: DragEvent) {
		if (!hasFiles(e)) return;
		dragDepth = Math.max(0, dragDepth - 1);
		if (dragDepth === 0) dropActive = false;
	}

	function onkeydown(e: KeyboardEvent) {
		const target = e.target as HTMLElement;
		if (e.key !== '/' || target.closest('input, textarea, [contenteditable]')) return;
		e.preventDefault();
		searchInput?.focus();
	}

	function ondrop(e: DragEvent) {
		if (!hasFiles(e)) return;
		e.preventDefault();
		dragDepth = 0;
		dropActive = false;
		const file = e.dataTransfer?.files?.[0];
		if (!file) return;
		routeDroppedFile(file);
	}
</script>

<svelte:head>
	<title>iHATEWebP - Convert .webp to .png for Free</title>
	<meta
		name="description"
		content="A free, private toolbox of {TOOLS.length} small tools: convert WebP to PNG, compress and edit images, PDFs, video, GIFs and more. Nothing leaves your browser."
	/>
	<meta name="keywords" content="i,hate,webp,png,convert,compress,flip,rotate" />
</svelte:head>

<svelte:window
	{onkeydown}
	{ondragenter}
	{ondragleave}
	ondragover={(e) => hasFiles(e) && e.preventDefault()}
	{ondrop}
/>

{#if dropActive}
	<div
		class="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-background/70 p-6 backdrop-blur-sm animate-in fade-in-0"
		aria-hidden="true"
	>
		<div class="drop-ring active w-full max-w-2xl rounded-2xl">
			<div class="grid place-items-center rounded-[inherit] bg-card p-16 text-center">
				<Upload class="mb-3 size-10 animate-bounce text-primary" />
				<p class="text-2xl font-extrabold tracking-tight">Let go. We'll take it from here.</p>
				<p class="mt-1 text-muted-foreground">Nothing gets uploaded.</p>
			</div>
		</div>
	</div>
{/if}

<div class="mx-auto flex w-full max-w-5xl flex-col">
	<hgroup class="mt-6 mb-8 text-center sm:mt-10">
		<h1 class="text-6xl sm:text-7xl"><Wordmark playOnLoad /></h1>
		<p class="mt-8 text-lg text-balance">
			<a
				href="/about/"
				class="cursor-help text-muted-foreground"
				>Free file tools that run in your browser. No uploads, no sign-ups.</a
			>
		</p>
	</hgroup>

	<div class="drop-ring mx-auto mb-4 w-full max-w-xl rounded-xl" class:active={dropActive}>
		<div
			class="flex flex-col items-center gap-3 rounded-[inherit] bg-card px-4 py-6 sm:flex-row sm:text-left"
			role="region"
			aria-label="Drop any file to open a matching tool"
		>
			<span
				class="grid size-11 shrink-0 place-items-center rounded-full bg-primary/15 text-primary"
			>
				<Upload class="size-5" />
			</span>
			<div class="flex-1">
				<p class="font-bold">Drop anything, anywhere</p>
				<p class="text-sm text-muted-foreground">We'll detect the type and open the right tool.</p>
			</div>
			<input
				class="hidden"
				type="file"
				bind:this={dropInput}
				onchange={(e) => {
					const file = e.currentTarget.files?.[0];
					if (file) routeDroppedFile(file);
					e.currentTarget.value = '';
				}}
			/>
			<Button type="button" onclick={() => dropInput?.click()}>Choose a file</Button>
		</div>
	</div>
	{#if dropError}
		<p class="mb-4 text-sm text-destructive">{dropError}</p>
	{/if}

	{#if chooser}
		<div
			class="mx-auto mb-6 w-full max-w-xl rounded-xl border bg-card p-4 text-left shadow-lg animate-in fade-in-0 slide-in-from-top-2"
		>
			<div class="flex items-center gap-3">
				<span class="grid size-10 place-items-center rounded-md bg-muted">
					<FileIcon class="size-5" />
				</span>
				<div class="min-w-0 flex-1">
					<p class="truncate font-semibold">{chooser.file.name}</p>
					<span
						class="inline-block rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary"
						>{chooser.label}</span
					>
				</div>
				<Button
					variant="ghost"
					size="icon"
					aria-label="Cancel"
					onclick={() => (chooser = undefined)}><X /></Button
				>
			</div>
			<h2 class="mt-4 mb-2 text-sm font-bold text-muted-foreground">Open with…</h2>
			<ul class="grid gap-1.5 sm:grid-cols-2">
				{#each chooser.tools as option (option.href + option.label)}
					{@const Icon = toolForPath(option.href.split('?')[0])?.icon ?? FileIcon}
					<li>
						<button
							class="group flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition hover:border-primary/60 hover:bg-muted"
							onclick={() => openTool(option)}
						>
							<Icon class="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
							<span class="min-w-0">
								<span class="block font-semibold">{option.label}</span>
								<span class="block truncate text-xs text-muted-foreground"
									>{option.description}</span
								>
							</span>
						</button>
					</li>
				{/each}
			</ul>
		</div>
	{/if}

	<div class="sticky top-0 z-30 -mx-5 mt-4 mb-2 bg-background/75 px-5 py-3 backdrop-blur-md">
		<div class="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center">
			<label class="relative block shrink-0 sm:w-60">
				<span class="sr-only">Filter tools</span>
				<SearchIcon
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				/>
				<input
					bind:this={searchInput}
					bind:value={query}
					type="search"
					placeholder="Filter {TOOLS.length} tools…"
					class="h-9 w-full rounded-lg border bg-card/60 pr-8 pl-9 text-sm outline-none focus-visible:border-primary"
					onkeydown={(e) => {
						if (e.key === 'Escape') query = '';
						if (e.key === 'Enter' && sections[0]?.tools[0]) goto(sections[0].tools[0].href);
					}}
				/>
				<kbd
					class="absolute top-1/2 right-2 -translate-y-1/2 rounded border px-1.5 text-xs text-muted-foreground"
					class:hidden={query}>/</kbd
				>
			</label>
			<div
				class="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 sm:flex-wrap sm:overflow-visible"
				role="tablist"
				aria-label="Categories"
			>
				{#each [{ id: 'all', name: 'All', short: 'All' }, ...CATEGORIES] as c (c.id)}
					<button
						role="tab"
						aria-selected={category === c.id && !query}
						class="shrink-0 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap text-muted-foreground transition hover:text-foreground aria-selected:border-primary aria-selected:bg-primary aria-selected:text-primary-foreground"
						onclick={() => {
							category = c.id as CategoryId | 'all';
							query = '';
						}}>{c.short}</button
					>
				{/each}
			</div>
		</div>
	</div>

	<div class="text-left">
		{#each sections as section (section.id)}
			<section class="mt-6 first:mt-2">
				<h2 class="mb-2.5 flex items-baseline gap-2 text-sm font-bold tracking-wider uppercase">
					{section.name}
					<span class="text-xs font-normal text-muted-foreground">{section.tools.length}</span>
				</h2>
				<ul class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
					{#each section.tools as tool (tool.href)}
						<li><ToolCard {tool} /></li>
					{/each}
				</ul>
			</section>
		{/each}
		{#if resultCount === 0}
			<p class="py-12 text-center text-muted-foreground">
				No tool matches “{query}”. <a class="underline" href="/contributing/">Suggest one?</a>
			</p>
		{/if}
	</div>
</div>

<style>
	/* An animated red gradient border. */
	.drop-ring {
		padding: 1px;
		background: conic-gradient(
			from var(--angle, 0deg),
			var(--border),
			var(--primary),
			var(--border) 40%,
			var(--border)
		);
		animation: spin-ring 6s linear infinite;
	}
	.drop-ring.active,
	.drop-ring:hover {
		animation-duration: 1.5s;
		box-shadow: 0 0 40px -10px var(--glow);
	}
	@property --angle {
		syntax: '<angle>';
		initial-value: 0deg;
		inherits: false;
	}
	@keyframes spin-ring {
		to {
			--angle: 360deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.drop-ring {
			animation: none;
		}
	}
	.no-scrollbar {
		scrollbar-width: none;
	}
</style>
