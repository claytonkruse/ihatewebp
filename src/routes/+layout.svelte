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
	import AnalyticsBeacon from '$lib/components/AnalyticsBeacon.svelte';
	import { toolForPath, toolSlug } from '$lib/toolRegistry';
	import { SITE_NAME, DEFAULT_DESCRIPTION, absoluteUrl, canonicalPath } from '$lib/site';
	import { toolBreadcrumbJsonLd } from '$lib/jsonLd';
	import Seo from '$lib/components/Seo.svelte';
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
	const canonical = $derived(absoluteUrl(canonicalPath(page.url.pathname)));
	const ogImage = $derived(absoluteUrl('/og-default.jpg'));
	const defaultOgTitle = $derived(
		isHome
			? `${SITE_NAME} - Convert .webp to .png for Free`
			: tool
				? `${tool.name} - ${SITE_NAME}`
				: SITE_NAME
	);
	const defaultOgDescription = $derived(
		isHome
			? DEFAULT_DESCRIPTION
			: tool
				? `${tool.description}. Free, private, and processed in your browser — nothing is uploaded.`
				: DEFAULT_DESCRIPTION
	);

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

<svelte:head>
	<link rel="canonical" href={canonical} />
	<meta name="application-name" content={SITE_NAME} />
	<meta name="theme-color" content="#ff0000" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={defaultOgTitle} />
	<meta property="og:description" content={defaultOgDescription} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="720" />
	<meta property="og:image:alt" content="{SITE_NAME} — free private browser tools" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={defaultOgTitle} />
	<meta name="twitter:description" content={defaultOgDescription} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

{#if tool}
	<Seo jsonLd={toolBreadcrumbJsonLd(tool)} />
{/if}

<ModeWatcher disableTransitions={false} />
<AnalyticsBeacon />

<TooltipProvider>
	<div class="px-5">
		<!-- Header + main fill the viewport so the footer starts just below the fold on short pages. -->
		<div class="flex min-h-svh flex-col">
			<header class="relative z-40 flex h-14 shrink-0 items-center gap-3" class:mb-4={!isHome}>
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

			<main class="flex flex-1 flex-col text-center" id="main">
				<!--
					flex-1 fills the viewport under the header on short pages so the footer
					starts just below the fold. Bottom padding adds breathing room before
					the footer when page content is already long enough to scroll.
				-->
				<div class="flex-1 pb-24 sm:pb-32">
					{@render children()}
				</div>
			</main>
		</div>

		<Footer />
	</div>
	<CommandPalette />
</TooltipProvider>
