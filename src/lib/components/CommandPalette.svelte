<script lang="ts" module>
	const OPEN_EVENT = 'open-command-palette';

	/** Open the tool search from anywhere. */
	export function openCommandPalette() {
		window.dispatchEvent(new Event(OPEN_EVENT));
	}
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { CATEGORIES, TOOLS, searchTools, type Tool } from '$lib/toolRegistry';
	import SearchIcon from '@lucide/svelte/icons/search';
	import CornerDownLeft from '@lucide/svelte/icons/corner-down-left';

	let dialog: HTMLDialogElement | undefined = $state();
	let query = $state('');
	let active = $state(0);
	let input: HTMLInputElement | undefined = $state();
	let list: HTMLUListElement | undefined = $state();

	const results = $derived(searchTools(query));
	const categoryName = (tool: Tool) => CATEGORIES.find((c) => c.id === tool.category)?.name;

	$effect(() => {
		// Keep the highlight in range when the results change.
		if (active >= results.length) active = Math.max(0, results.length - 1);
	});

	function show() {
		if (!dialog || dialog.open) return;
		dialog.showModal();
		input?.focus();
	}

	$effect(() => {
		window.addEventListener(OPEN_EVENT, show);
		return () => window.removeEventListener(OPEN_EVENT, show);
	});

	function onWindowKeydown(e: KeyboardEvent) {
		if (e.key?.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			if (dialog?.open) dialog.close();
			else show();
		}
	}

	function onInputKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			active = (active + 1) % Math.max(results.length, 1);
			scrollActive();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			active = (active - 1 + results.length) % Math.max(results.length, 1);
			scrollActive();
		} else if (e.key === 'Enter' && results[active]) {
			e.preventDefault();
			open(results[active]);
		}
	}

	function scrollActive() {
		queueMicrotask(() =>
			list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
		);
	}

	function open(tool: Tool) {
		dialog?.close();
		goto(tool.href);
	}
</script>

<svelte:window onkeydown={onWindowKeydown} />

<dialog
	bind:this={dialog}
	class="m-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-xl border bg-popover p-0 text-popover-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm open:animate-in open:fade-in-0 open:zoom-in-95"
	aria-label="Search tools"
	onclose={() => {
		query = '';
		active = 0;
	}}
	onclick={(e) => {
		if (e.target === dialog) dialog?.close();
	}}
>
	<div class="flex items-center gap-2 border-b px-3">
		<SearchIcon class="size-4 text-muted-foreground" />
		<input
			bind:this={input}
			bind:value={query}
			oninput={() => (active = 0)}
			onkeydown={onInputKeydown}
			class="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
			placeholder="Search {TOOLS.length} tools…"
			role="combobox"
			aria-expanded="true"
			aria-controls="command-results"
			aria-activedescendant={results[active] ? `command-${active}` : undefined}
			autocomplete="off"
			spellcheck="false"
		/>
		<kbd class="rounded border px-1.5 py-0.5 text-xs text-muted-foreground">Esc</kbd>
	</div>
	<ul
		bind:this={list}
		id="command-results"
		role="listbox"
		class="max-h-[50vh] overflow-y-auto p-1.5"
	>
		{#each results as tool, i (tool.href)}
			<li
				id="command-{i}"
				role="option"
				aria-selected={i === active}
				class="flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm aria-selected:bg-muted"
				onpointermove={() => (active = i)}
				onclick={() => open(tool)}
				onkeydown={() => {}}
			>
				<span
					class="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"
					class:!bg-primary={i === active}
					class:!text-primary-foreground={i === active}
				>
					<tool.icon class="size-4" />
				</span>
				<span class="min-w-0 flex-1">
					<span class="block font-semibold">{tool.name}</span>
					<span class="block truncate text-xs text-muted-foreground">{tool.description}</span>
				</span>
				<span class="hidden text-xs text-muted-foreground sm:block">{categoryName(tool)}</span>
				{#if i === active}<CornerDownLeft class="size-3.5 text-muted-foreground" />{/if}
			</li>
		{:else}
			<li class="px-3 py-6 text-center text-sm text-muted-foreground">
				No tool matches “{query}”. Yet.
			</li>
		{/each}
	</ul>
</dialog>
