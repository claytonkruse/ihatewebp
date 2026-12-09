<script lang="ts">
	import { env } from '$env/dynamic/public';
	import Wordmark from '$lib/components/Wordmark.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import {
		normalizeAnalyticsDashboardUrl,
		normalizeAnalyticsProviderLabel
	} from '$lib/analyticsConfig';
	import ChartNoAxesColumn from '@lucide/svelte/icons/chart-no-axes-column';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';

	const dashboardUrl = normalizeAnalyticsDashboardUrl(env.PUBLIC_ANALYTICS_DASHBOARD_URL);
	const provider = normalizeAnalyticsProviderLabel(env.PUBLIC_ANALYTICS_PROVIDER);
	const hasDashboard = dashboardUrl.length > 0;

	const principles = [
		{
			icon: EyeOff,
			title: 'No file telemetry',
			text: 'Tools never send the images, PDFs, video, or other files you open to an analytics service. Processing stays in your browser.'
		},
		{
			icon: ShieldCheck,
			title: 'Privacy-friendly only',
			text: 'If traffic analytics are enabled, they should be cookieless and privacy-friendly (for example Plausible, Fathom, or Cloudflare Web Analytics)—not ad-tech fingerprinting.'
		},
		{
			icon: ChartNoAxesColumn,
			title: 'Public by default',
			text: 'Aggregate site stats belong on this page when a public share dashboard is configured, so anyone can see what we measure.'
		}
	];
</script>

<Seo
	title="Analytics - iHATEWebP"
	description="How iHATEWebP measures site traffic: privacy-first page views only, never your files, with an optional public dashboard."
/>

<div class="mx-auto max-w-3xl">
	<hgroup class="mt-6 mb-10">
		<p class="mb-2 text-sm font-semibold tracking-widest text-primary uppercase">Analytics</p>
		<h1 class="text-5xl sm:text-6xl"><Wordmark /></h1>
		<p class="mx-auto mt-8 max-w-xl text-lg text-balance text-muted-foreground">
			What we measure on the public site, what we never collect from tools, and—when configured—a
			live look at aggregate traffic.
		</p>
	</hgroup>

	<ul class="grid gap-3 text-left sm:grid-cols-3">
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

	<section class="mt-14 space-y-4 text-left text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">What we measure</h2>
		<p>
			Product tools do not report which files you open, their contents, or any exports you save.
			Optional site analytics—if enabled by the site owner—are limited to ordinary aggregate web
			metrics such as page views, referrers, and popular paths. That is traffic for the static pages,
			not a feed of your documents.
		</p>
		<p>
			Hosting that serves the HTML, CSS, and JavaScript still sees normal requests for those assets,
			the same as any static website. See
			<a class="underline underline-offset-2 hover:text-foreground" href="/about/">About</a>
			for the no-upload product promises.
		</p>
	</section>

	<section class="mt-10 space-y-4 text-left text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">Current status</h2>
		{#if hasDashboard}
			<p>
				A public {provider || 'analytics'} dashboard is embedded below. Figures are aggregate site
				traffic only.
			</p>
		{:else}
			<p>
				No public analytics dashboard URL is configured in this build
				(<code class="text-foreground">PUBLIC_ANALYTICS_DASHBOARD_URL</code> is unset). The shipped
				app does not invent tracking IDs: until the site owner binds a privacy-friendly provider and
				a public share link, this page documents the policy instead of showing live charts.
			</p>
			<p class="text-sm">
				Maintainers: set <code class="text-foreground">PUBLIC_ANALYTICS_DASHBOARD_URL</code> (https
				share/embed URL) and optionally
				<code class="text-foreground">PUBLIC_ANALYTICS_PROVIDER</code> in hosting env, then redeploy.
				Do not commit secrets; bind them in the host or Cursor app secrets.
			</p>
		{/if}
	</section>

	{#if hasDashboard}
		<section class="mt-10 text-left" aria-label="Public analytics dashboard">
			<div class="overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm">
				<iframe
					title="{provider || 'Public'} analytics dashboard"
					src={dashboardUrl}
					class="h-[36rem] w-full bg-background"
					loading="lazy"
					referrerpolicy="no-referrer"
				></iframe>
			</div>
			<p class="mt-3 text-center text-sm text-muted-foreground">
				Embedded from {provider || 'the configured provider'}. Open the
				<a
					class="underline underline-offset-2 hover:text-foreground"
					href={dashboardUrl}
					target="_blank"
					rel="noopener noreferrer">full dashboard</a
				>
				if the frame is blocked.
			</p>
		</section>
	{/if}
</div>
