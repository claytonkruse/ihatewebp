<script lang="ts">
	import Wordmark from '$lib/components/Wordmark.svelte';
	import { TOOLS } from '$lib/toolRegistry';
	import { SITE_NAME, SITE_URL } from '$lib/site';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
</script>

<svelte:head>
	<title>Privacy - {SITE_NAME}</title>
	<meta
		name="description"
		content="How iHATEWebP handles privacy: tools run in your browser, files are not uploaded to our servers, and there are no accounts."
	/>
</svelte:head>

<div class="mx-auto max-w-3xl text-left">
	<hgroup class="mt-6 mb-10 text-center">
		<p class="mb-2 text-sm font-semibold tracking-widest text-primary uppercase">Privacy</p>
		<h1 class="text-4xl sm:text-5xl"><Wordmark /></h1>
		<p class="mx-auto mt-6 max-w-xl text-lg text-balance text-muted-foreground">
			{SITE_NAME} is built so your files stay on your device. This page states what the site does and
			does not do today.
		</p>
	</hgroup>

	<section class="space-y-4 text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">Short version</h2>
		<p>
			The {TOOLS.length} tools on this site run in your browser. Image, PDF, video, audio, and other
			file work uses client-side APIs (for example canvas, FileReader, Blob, and Web Crypto). The
			static site has no application backend that receives your files, so there is nowhere for those
			tools to upload them.
		</p>
		<p>
			There are no accounts, no sign-in, and no product paywall. We do not ask you to create a
			profile to use a tool.
		</p>
	</section>

	<section class="mt-10 space-y-4 text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">What stays on your device</h2>
		<ul class="list-disc space-y-2 pl-5">
			<li>Files you open in a tool stay local to that browser session unless you save or share them yourself.</li>
			<li>Processing happens on your device; the tool pages do not POST your files to {SITE_URL} for conversion or editing.</li>
			<li>Results you download or copy are created in the browser and saved by you.</li>
		</ul>
	</section>

	<section class="mt-10 space-y-4 text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">What this page is not claiming</h2>
		<ul class="list-disc space-y-2 pl-5">
			<li>
				We are not promising that every browser extension, OS feature, or network path around the
				browser is invisible—only that these tools are designed not to upload your files to our
				servers.
			</li>
			<li>
				Optional actions you take outside a tool (for example pasting content into another site, or
				using a browser feature that phones home) are outside what {SITE_NAME} controls.
			</li>
			<li>
				Hosting providers that serve the static HTML, CSS, and JavaScript still see ordinary web
				requests for those assets, the same as any static website.
			</li>
		</ul>
	</section>

	<section class="mt-10 space-y-4 text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">Accounts, cookies, and analytics</h2>
		<p>
			There is no account system and no advertising scripts. The site may record first-party
			aggregate pageviews (URL path only) and tool-page views so anyone can read totals on
			<a class="underline underline-offset-2 hover:text-foreground" href="/analytics/">Analytics</a>.
			Those counters do not use cookies, do not fingerprint browsers, do not claim unique visitors,
			and never include the files you open in tools. A user-agent string may be checked in memory to
			skip obvious bots and is not stored with the counters.
		</p>
		<p>
			Browsers may store normal site data for the Progressive Web App (for example a service worker
			cache so pages work offline, and light/dark preference). That data stays on your device and is
			not a file upload of the images or documents you open in tools.
		</p>
	</section>

	<section class="mt-10 space-y-4 text-muted-foreground">
		<h2 class="text-lg font-semibold text-foreground">Language</h2>
		<p>
			The site is English-only for now (<code class="text-foreground">lang=&quot;en&quot;</code>). There
			are no translated mirrors and no <code class="text-foreground">hreflang</code> alternates.
		</p>
	</section>

	<section class="mt-14">
		<h2 class="mb-4 text-center text-sm font-bold tracking-wider uppercase">FAQ</h2>
		<div class="divide-y overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm">
			<details class="group" open>
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Do you upload my files?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">
					No. The tools process files in your browser. Your files are not uploaded to our servers
					for conversion or editing.
				</p>
			</details>
			<details class="group">
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Do you store my files?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">
					No. There is no product backend storing your uploads. What you open in a tool stays on
					your device unless you export or share it yourself.
				</p>
			</details>
			<details class="group">
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Do I need an account?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">
					No. There is no sign-up and nothing to log in to.
				</p>
			</details>
			<details class="group">
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Is there a longer About page?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">
					Yes — see <a class="underline underline-offset-2 hover:text-foreground" href="/about/"
						>About</a
					> for why the project exists, and
					<a class="underline underline-offset-2 hover:text-foreground" href="/contributing/"
						>Contributing</a
					> if you want to suggest a tool.
				</p>
			</details>
		</div>
	</section>
</div>
