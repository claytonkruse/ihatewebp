<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick } from 'svelte';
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
	import Seo from '$lib/components/Seo.svelte';
	import { homeJsonLd } from '$lib/jsonLd';
	import { GITHUB_URL } from '$lib/site';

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
	let chooser:
		| {
				file: File;
				label: string;
				tools: ToolOption[];
				category: string;
				mime: string;
		  }
		| undefined = $state();
	let chooserQuery = $state('');
	let chooserFilterInput: HTMLInputElement | undefined = $state();
	let dropInput: HTMLInputElement | undefined = $state();
	let previewUrl = $state('');

	const filteredChooserTools = $derived.by(() => {
		if (!chooser) return [];
		const q = chooserQuery.trim().toLowerCase();
		if (!q) return chooser.tools;
		return chooser.tools.filter((tool) => {
			const haystack = `${tool.label} ${tool.description}`.toLowerCase();
			return haystack.includes(q);
		});
	});

	const previewKind = $derived.by(() => {
		if (!chooser) return 'file' as const;
		const mime = chooser.mime || chooser.file.type;
		if (mime.startsWith('image/') || chooser.category === 'image') return 'image' as const;
		if (mime.startsWith('video/') || chooser.category === 'video') return 'video' as const;
		if (mime.startsWith('audio/') || chooser.category === 'audio') return 'audio' as const;
		return 'file' as const;
	});

	$effect(() => {
		if (!chooser) {
			chooserQuery = '';
			return;
		}
		chooserQuery = '';
		tick().then(() => chooserFilterInput?.focus());
	});

	$effect(() => {
		const file = chooser?.file;
		if (!file) {
			previewUrl = '';
			return;
		}
		const url = URL.createObjectURL(file);
		previewUrl = url;
		return () => {
			URL.revokeObjectURL(url);
			if (previewUrl === url) previewUrl = '';
		};
	});

	function formatSize(bytes: number) {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	}

	function clearChooser() {
		chooser = undefined;
		dropError = '';
	}

	function openFilePicker() {
		dropInput?.click();
	}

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

			chooser = {
				file,
				label,
				tools,
				category: detected?.category ?? 'other',
				mime: detected?.mime || file.type || ''
			};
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

<Seo
	title="iHATEWebP - Convert .webp to .png for Free"
	description="A free, private toolbox of {TOOLS.length} small tools: convert WebP to PNG, compress and edit images, PDFs, video, GIFs and more. Nothing leaves your browser."
	jsonLd={homeJsonLd(TOOLS.length)}
/>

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
			<a href="/about/" class="cursor-help text-muted-foreground"
				>Free file tools that run in your browser. No uploads, no sign-ups, no limits.</a
			>
		</p>
	</hgroup>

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

	{#if chooser}
		<div
			class="drop-ring mx-auto mb-4 w-full max-w-xl rounded-xl animate-in fade-in-0"
			class:active={dropActive}
		>
			<div class="relative overflow-hidden rounded-[inherit] bg-card text-left">
				<button
					type="button"
					class="block w-full cursor-pointer text-left outline-none transition hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
					aria-label="Selected file preview. Click or drop to choose a different file."
					onclick={openFilePicker}
				>
					{#if previewKind === 'image' && previewUrl}
						<div class="checkerboard relative max-h-56 overflow-hidden border-b bg-muted/30">
							<img
								src={previewUrl}
								alt=""
								class="mx-auto max-h-56 w-full object-contain"
								draggable="false"
							/>
						</div>
					{:else if previewKind === 'video' && previewUrl}
						<div class="relative max-h-56 overflow-hidden border-b bg-black">
							<video
								src={previewUrl}
								class="mx-auto max-h-56 w-full object-contain"
								muted
								playsinline
								preload="metadata"
							></video>
						</div>
					{:else}
						<div class="flex items-center justify-center border-b bg-muted/40 px-4 py-10">
							<span
								class="grid size-16 place-items-center rounded-2xl bg-background text-muted-foreground shadow-sm"
							>
								<FileIcon class="size-8" />
							</span>
						</div>
					{/if}

					<div class="px-4 py-3 pr-12">
						<p class="truncate font-semibold">{chooser.file.name}</p>
						<p
							class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
						>
							<span
								class="inline-block rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary"
								>{chooser.label}</span
							>
							<span>{formatSize(chooser.file.size)}</span>
						</p>
						<p class="mt-1 text-xs text-muted-foreground">
							Click or drop to choose a different file
						</p>
					</div>
				</button>
				<Button
					type="button"
					variant="secondary"
					size="icon"
					class="absolute top-2 right-2 size-8 rounded-full shadow-sm"
					aria-label="Clear selected file"
					onclick={clearChooser}><X class="size-4" /></Button
				>
			</div>
		</div>

		<div
			class="mx-auto mb-6 w-full max-w-xl rounded-xl border bg-card p-4 text-left shadow-lg animate-in fade-in-0 slide-in-from-top-2"
		>
			<h2 class="mb-2 text-sm font-bold text-muted-foreground">Open with…</h2>
			<label class="relative mb-2 block">
				<span class="sr-only">Filter tool options</span>
				<SearchIcon
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				/>
				<input
					bind:this={chooserFilterInput}
					bind:value={chooserQuery}
					type="search"
					placeholder="Filter {chooser.tools.length} options…"
					class="h-9 w-full rounded-lg border bg-card/60 pr-3 pl-9 text-sm outline-none focus-visible:border-primary"
					onkeydown={(e) => {
						if (e.key === 'Escape') chooserQuery = '';
						if (e.key === 'Enter' && filteredChooserTools[0]) {
							e.preventDefault();
							openTool(filteredChooserTools[0]);
						}
					}}
				/>
			</label>
			<ul class="grid gap-1.5 sm:grid-cols-2">
				{#each filteredChooserTools as option (option.href + option.label)}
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
			{#if filteredChooserTools.length === 0}
				<p class="py-4 text-center text-sm text-muted-foreground">
					No option matches “{chooserQuery}”.
				</p>
			{/if}
		</div>
	{:else}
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
				<Button type="button" onclick={openFilePicker}>Choose a file</Button>
			</div>
		</div>
	{/if}
	{#if dropError}
		<p class="mb-4 text-sm text-destructive">{dropError}</p>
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
			<section class="mt-6 scroll-mt-28 first:mt-2" id={section.id}>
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
				No tool matches “{query}”.
				<a class="underline" href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
					>Suggest one?</a
				>
			</p>
		{/if}
	</div>
</div>

<style>
	.no-scrollbar {
		scrollbar-width: none;
	}
</style>
