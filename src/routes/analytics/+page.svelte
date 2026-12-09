<script lang="ts">
	import { onMount } from 'svelte';
	import Wordmark from '$lib/components/Wordmark.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import {
		emptyPublicAnalyticsStats,
		formatMetricNumber,
		loadPublicAnalyticsStats,
		type PublicAnalyticsStats
	} from '$lib/analyticsStats';
	import ChartNoAxesColumn from '@lucide/svelte/icons/chart-no-axes-column';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';

	let stats = $state<PublicAnalyticsStats>(emptyPublicAnalyticsStats());
	let loadState = $state<'loading' | 'ready' | 'error'>('loading');
	let loadError = $state('');

	const metricCards = $derived([
		{
			label: 'Pageviews',
			value: formatMetricNumber(stats.pageviews),
			hint: stats.period
		},
		{
			label: 'Tool page views',
			value: formatMetricNumber(stats.toolViews),
			hint: 'Views of tool routes only'
		},
		{
			label: 'Tracked paths',
			value: formatMetricNumber(stats.pages.length),
			hint: 'Paths with at least one view (top list)'
		},
		{
			label: 'Days with traffic',
			value: formatMetricNumber(stats.days.filter((d) => d.pageviews > 0).length),
			hint: 'UTC days in the recent window'
		}
	]);

	const maxDay = $derived(Math.max(1, ...stats.days.map((d) => d.pageviews), 1));

	const principles = [
		{
			icon: EyeOff,
			title: 'No file telemetry',
			text: 'Tools never send the images, PDFs, video, or other files you open. Counters only see the URL path of the page, not file contents.'
		},
		{
			icon: ShieldCheck,
			title: 'No fingerprints',
			text: 'First-party aggregates only: pageviews and tool-page views. No cookies, no visitor IDs, no advertising scripts, no unique-user claims.'
		},
		{
			icon: ChartNoAxesColumn,
			title: 'Public by design',
			text: 'Anyone can read these totals on this page. We store integer counters (path, day, tool)—nothing that identifies a person.'
		}
	];

	onMount(() => {
		loadPublicAnalyticsStats()
			.then((result) => {
				stats = result;
				loadState = result.error ? 'error' : 'ready';
				if (result.error) loadError = result.error;
			})
			.catch((err: unknown) => {
				loadError = err instanceof Error ? err.message : 'Failed to load analytics';
				loadState = 'error';
			});
	});
</script>

<Seo
	title="Analytics - iHATEWebP"
	description="Public first-party usage stats for iHATEWebP: aggregate pageviews and tool-page views only, never your files."
/>

<div class="mx-auto max-w-4xl">
	<hgroup class="mt-6 mb-10">
		<p class="mb-2 text-sm font-semibold tracking-widest text-primary uppercase">Analytics</p>
		<h1 class="text-5xl sm:text-6xl"><Wordmark /></h1>
		<p class="mx-auto mt-8 max-w-2xl text-lg text-balance text-muted-foreground">
			Public first-party usage counters for iHATEWebP. Aggregate pageviews only—never the files you
			open in tools.
		</p>
	</hgroup>

	<section class="text-left" aria-label="Live usage metrics">
		<div class="mb-3 flex flex-wrap items-end justify-between gap-2">
			<h2 class="text-lg font-semibold text-foreground">Live numbers</h2>
			{#if loadState === 'ready'}
				<p class="text-xs text-muted-foreground">
					{#if stats.mode === 'remote'}
						Durable HTTPS counter store
					{:else if stats.mode === 'redis'}
						Durable Redis store
					{:else}
						In-memory / non-durable store
					{/if}
					{#if stats.updatedAt}
						· Updated {stats.updatedAt}
					{/if}
				</p>
			{:else if loadState === 'loading'}
				<p class="text-xs text-muted-foreground">Loading aggregates…</p>
			{/if}
		</div>

		{#if loadState === 'error'}
			<p
				class="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-muted-foreground"
			>
				Could not load live metrics ({loadError}).
			</p>
		{/if}

		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{#each metricCards as card (card.label)}
				<li class="rounded-xl border bg-card/60 p-4 backdrop-blur-sm">
					<p class="text-xs font-bold tracking-wider text-muted-foreground uppercase">
						{card.label}
					</p>
					<p
						class="mt-2 font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums"
					>
						{#if loadState === 'loading'}
							<span class="text-muted-foreground">…</span>
						{:else}
							{card.value}
						{/if}
					</p>
					<p class="mt-1 text-xs text-muted-foreground">{card.hint}</p>
				</li>
			{/each}
		</ul>

		{#if loadState === 'ready' && !stats.durable}
			<p class="mt-4 text-sm text-muted-foreground">
				Counters are running in-process only right now (fine for local dev). For durable public
				stats, set
				<code class="text-foreground">ANALYTICS_UPSTASH_REDIS_REST_URL</code> and
				<code class="text-foreground">ANALYTICS_UPSTASH_REDIS_REST_TOKEN</code>
				to the VPS Redis REST endpoint (see
				<code class="text-foreground">docs/analytics-store.md</code>), then redeploy.
			</p>
		{/if}
	</section>

	{#if stats.days.length && loadState === 'ready'}
		<section class="mt-10 text-left" aria-label="Recent daily pageviews">
			<h2 class="mb-3 text-lg font-semibold text-foreground">Recent days (UTC)</h2>
			<ul class="flex h-28 items-stretch gap-1 rounded-xl border bg-card/60 p-4 backdrop-blur-sm">
				{#each stats.days as day (day.day)}
					<li
						class="flex min-w-0 flex-1 items-end justify-center"
						title="{day.day}: {day.pageviews}"
					>
						<span
							class="w-full max-w-[1.25rem] rounded-sm bg-primary/80"
							style:height="{Math.max(8, Math.round((day.pageviews / maxDay) * 100))}%"
						></span>
						<span class="sr-only">{day.day}: {day.pageviews} pageviews</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if (stats.pages.length || stats.tools.length) && loadState === 'ready'}
		<section class="mt-10 grid gap-4 text-left md:grid-cols-2" aria-label="Top paths and tools">
			{#if stats.pages.length}
				<div class="rounded-xl border bg-card/60 p-4 backdrop-blur-sm">
					<h2 class="text-sm font-bold tracking-wider text-muted-foreground uppercase">
						Top pages
					</h2>
					<ul class="mt-3 divide-y">
						{#each stats.pages as row (row.path ?? row.name)}
							<li class="flex items-baseline justify-between gap-3 py-2 text-sm">
								<span class="min-w-0 truncate font-mono text-foreground">{row.path}</span>
								<span class="shrink-0 tabular-nums text-muted-foreground">
									{formatMetricNumber(row.pageviews)}
								</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
			{#if stats.tools.length}
				<div class="rounded-xl border bg-card/60 p-4 backdrop-blur-sm">
					<h2 class="text-sm font-bold tracking-wider text-muted-foreground uppercase">
						Top tools
					</h2>
					<ul class="mt-3 divide-y">
						{#each stats.tools as row (row.path ?? row.name)}
							<li class="flex items-baseline justify-between gap-3 py-2 text-sm">
								<span class="min-w-0 truncate text-foreground">{row.name ?? row.path}</span>
								<span class="shrink-0 tabular-nums text-muted-foreground">
									{formatMetricNumber(row.pageviews)}
								</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</section>
	{/if}

	<ul class="mt-12 grid gap-3 text-left sm:grid-cols-3">
		{#each principles as principle (principle.title)}
			<li class="rounded-xl border bg-card/60 p-4 backdrop-blur-sm">
				<span class="mb-3 grid size-9 place-items-center rounded-lg bg-primary/15 text-primary">
					<principle.icon class="size-5" />
				</span>
				<h2 class="font-bold">{principle.title}</h2>
				<p class="mt-1 text-sm text-muted-foreground">{principle.text}</p>
			</li>
		{/each}
	</ul>

	<section class="mt-12 space-y-4 text-left text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">What is counted</h2>
		<p>
			Each allowed page load sends a tiny first-party beacon with the URL path only. Tool routes also
			increment a tool-page counter. We do not count unique visitors (that would need identifiers we
			refuse to collect). We do not record IPs, user agents, or file metadata in the store—user-agent
			is checked in memory only to skip obvious bots, then discarded.
		</p>
		<p>
			See
			<a class="underline underline-offset-2 hover:text-foreground" href="/about/#privacy">Privacy</a>
			and
			<a class="underline underline-offset-2 hover:text-foreground" href="/about/">About</a>.
			Raw JSON:
			<a class="underline underline-offset-2 hover:text-foreground" href="/api/analytics/public"
				>/api/analytics/public</a
			>.
		</p>
		<p class="text-sm">
			Why not pure static hosting? Shared counters need a writeable store. This site keeps tool pages
			prerendered, and runs small Vercel serverless routes for collect/read. Durable production stats
			POST/GET a first-party HTTPS counter service (aggregates only)—not a third-party analytics
			product.
		</p>
	</section>
</div>
