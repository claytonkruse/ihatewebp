<script lang="ts">
	import Wordmark from '$lib/components/Wordmark.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { ABOUT_FAQS, faqPageJsonLd } from '$lib/jsonLd';
	import { TOOLS } from '$lib/toolRegistry';
	import { SITE_NAME, SITE_URL } from '$lib/site';
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import UserX from '@lucide/svelte/icons/user-x';
	import InfinityIcon from '@lucide/svelte/icons/infinity';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	const promises = [
		{ icon: UserX, title: 'No accounts', text: 'No sign-up, no email, nothing to log in to.' },
		{ icon: InfinityIcon, title: 'No limits', text: 'No watermarks, no daily caps, no paywall.' },
		{ icon: CloudOff, title: 'No uploads', text: 'Every file is processed right in your browser.' }
	];
</script>

<Seo
	title="About iHATEWebP"
	description="Why iHATEWebP exists, how it keeps your files private, and answers to common questions."
	jsonLd={faqPageJsonLd()}
/>

<div class="mx-auto max-w-3xl">
	<hgroup class="mt-6 mb-10">
		<p class="mb-2 text-sm font-semibold tracking-widest text-primary uppercase">About</p>
		<h1 class="text-5xl sm:text-6xl"><Wordmark /></h1>
		<p class="mx-auto mt-8 max-w-xl text-lg text-balance text-muted-foreground">
			A free toolbox of {TOOLS.length} small tools for the file chores nobody wants to deal with. It started
			as a way to turn stubborn <code class="text-foreground">.webp</code> files into something your software
			will actually open.
		</p>
	</hgroup>

	<ul class="grid gap-3 text-left sm:grid-cols-3">
		{#each promises as promise (promise.title)}
			<li class="rounded-xl border bg-card/60 p-4 backdrop-blur-sm">
				<span class="mb-3 grid size-9 place-items-center rounded-lg bg-primary/15 text-primary">
					<promise.icon class="size-5" />
				</span>
				<h2 class="font-bold">{promise.title}</h2>
				<p class="mt-1 text-sm text-muted-foreground">{promise.text}</p>
			</li>
		{/each}
	</ul>

	<section class="mt-14 text-left">
		<h2 class="mb-4 text-center text-sm font-bold tracking-wider uppercase">FAQ</h2>
		<div class="divide-y overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm">
			{#each ABOUT_FAQS as faq, index (faq.question)}
				<details class="group" open={index === 0}>
					<summary
						class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
					>
						{faq.question}
						<ChevronDown
							class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
						/>
					</summary>
					<p class="px-5 pb-5 text-muted-foreground">
						{#if faq.question === 'Do you store my uploaded files?'}
							No. Your files are not even uploaded. All processing is done client-side in the browser.
							None of your files ever touch my servers. See
							<a class="underline underline-offset-2 hover:text-foreground" href="#privacy">Privacy</a>
							below for the careful wording.
						{:else}
							{faq.answer}
						{/if}
					</p>
				</details>
			{/each}
		</div>
	</section>

	<section id="privacy" class="mt-16 scroll-mt-20 text-left">
		<h2 class="mb-2 text-center text-sm font-bold tracking-wider text-primary uppercase">Privacy</h2>
		<p class="mx-auto mb-10 max-w-xl text-center text-muted-foreground text-balance">
			{SITE_NAME} is built so your files stay on your device. This section states what the site does and
			does not do today.
		</p>

		<div class="space-y-4 text-muted-foreground">
			<h3 class="text-lg font-semibold text-foreground">Short version</h3>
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
		</div>

		<div class="mt-10 space-y-4 text-muted-foreground">
			<h3 class="text-lg font-semibold text-foreground">What stays on your device</h3>
			<ul class="list-disc space-y-2 pl-5">
				<li>
					Files you open in a tool stay local to that browser session unless you save or share them
					yourself.
				</li>
				<li>
					Processing happens on your device; the tool pages do not POST your files to {SITE_URL} for
					conversion or editing.
				</li>
				<li>Results you download or copy are created in the browser and saved by you.</li>
			</ul>
		</div>

		<div class="mt-10 space-y-4 text-muted-foreground">
			<h3 class="text-lg font-semibold text-foreground">What this is not claiming</h3>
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
		</div>

		<div class="mt-10 space-y-4 text-muted-foreground">
			<h3 class="text-lg font-semibold text-foreground">Accounts, cookies, and analytics</h3>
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
		</div>

		<div class="mt-10 space-y-4 text-muted-foreground">
			<h3 class="text-lg font-semibold text-foreground">Language</h3>
			<p>
				The site is English-only for now (<code class="text-foreground">lang=&quot;en&quot;</code>). There
				are no translated mirrors and no <code class="text-foreground">hreflang</code> alternates.
			</p>
		</div>
	</section>
</div>
