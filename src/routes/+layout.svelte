<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import Button from '$lib/components/ui/button/button.svelte';
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
	import { Provider as TooltipProvider } from '$lib/components/ui/tooltip/index.js';
	import Footer from '$lib/components/Footer.svelte';
	import Wordmark from '$lib/components/Wordmark.svelte';
	import CommandPalette, { openCommandPalette } from '$lib/components/CommandPalette.svelte';
	import { toolForPath, toolSlug } from '$lib/toolRegistry';
	import SearchIcon from '@lucide/svelte/icons/search';
	let { children } = $props();

	import { ModeWatcher, setMode, resetMode, systemPrefersMode, mode } from 'mode-watcher';

	// Switches between the system setting and its opposite, so one more click always goes back to the system.
	function toggleMode() {
		if (mode.current === systemPrefersMode.current) {
			setMode(systemPrefersMode.current === 'dark' ? 'light' : 'dark');
		} else {
			resetMode();
		}
	}

	// Describes the current state.
	const modeLabel = $derived(
		mode.current === systemPrefersMode.current
			? `Following system (${mode.current})`
			: `${mode.current === 'dark' ? 'Dark' : 'Light'} (overriding system)`
	);

	import Sun from '~icons/line-md/moon-alt-to-sunny-outline-loop-transition';
	import Moon from '~icons/line-md/sunny-filled-loop-to-moon-filled-alt-loop-transition';

	const isHome = $derived(page.route.id === '/');
	const tool = $derived(toolForPath(page.url.pathname));

	let isMac = $state(false);
	$effect(() => {
		isMac = /Mac|iPhone|iPad/.test(navigator.platform);
	});

	// Cross-fade between pages, and morph a tool card's icon into the header badge.
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<ModeWatcher disableTransitions={false} />

<TooltipProvider>
	<div class="flex min-h-svh flex-col px-5">
		<header class="relative z-40 flex h-14 items-center gap-3" class:mb-4={!isHome}>
			{#if !isHome}
				<Wordmark href="/" class="shrink-0 text-2xl" />
				{#if tool}
					<span class="text-muted-foreground/50" aria-hidden="true">/</span>
					<a
						href={tool.href}
						class="flex min-w-0 items-center gap-2 text-sm font-semibold"
						aria-current="page"
					>
						<span
							class="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"
							style:view-transition-name="tool-{toolSlug(tool)}"
						>
							<tool.icon class="size-4" />
						</span>
						<span class="truncate">{tool.name}</span>
					</a>
				{/if}
			{/if}

			<nav class="ml-auto flex items-center gap-1">
				<Button
					variant="outline"
					size="sm"
					class="gap-2 bg-background/60 text-muted-foreground"
					onclick={openCommandPalette}
					aria-label="Search tools"
				>
					<SearchIcon class="size-4" />
					<span class="hidden sm:inline">Search tools</span>
					<kbd class="hidden rounded border px-1 text-[0.7rem] sm:inline"
						>{isMac ? '⌘' : 'Ctrl'} K</kbd
					>
				</Button>
				<Tooltip.Root>
					<Tooltip.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="icon"
								onclick={toggleMode}
								aria-label={modeLabel}
							>
								{#if mode.current === 'light'}
									<Sun />
								{:else}
									<Moon />
								{/if}
							</Button>
						{/snippet}
					</Tooltip.Trigger>
					<Tooltip.Content side="bottom" sideOffset={6}>{modeLabel}</Tooltip.Content>
				</Tooltip.Root>
			</nav>
		</header>

		<main class="flex-1 text-center" id="main">
			{@render children()}
		</main>

		<Footer />
	</div>
	<CommandPalette />
</TooltipProvider>
