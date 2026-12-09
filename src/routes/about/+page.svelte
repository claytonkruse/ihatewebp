<script lang="ts">
	import Wordmark from '$lib/components/Wordmark.svelte';
	import { TOOLS } from '$lib/toolRegistry';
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

<svelte:head>
	<title>About iHATEWebP</title>
	<meta
		name="description"
		content="Why iHATEWebP exists, how it keeps your files private, and answers to common questions."
	/>
</svelte:head>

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
			<details class="group" open>
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Do you really hate WebP?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">
					No. I just know a lot of people who exasperatedly say they do out of frustration when
					software does not support WebP. As a web developer, I am actually quite fond of WebP, as
					the compression is a fantastic upgrade from PNG.
				</p>
			</details>
			<details class="group">
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Do you store my uploaded files?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">
					No. Your files are not even uploaded. All processing is done client-side in the browser.
					None of your files ever touch my servers.
				</p>
			</details>
			<details class="group">
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
				>
					Can I send users of my app here to prepare files before uploading them to my app?
					<ChevronDown
						class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
					/>
				</summary>
				<p class="px-5 pb-5 text-muted-foreground">Yes.</p>
			</details>
			<!-- <details>
				<summary>Can I use this in a commercial or professional setting?</summary>
				<p>Yes.</p>
			</details> -->
			<!-- <details>
				<summary>How do I contribute?</summary>
				<p>Visit the <a href="/contributing/">contributing</a> page for more information.</p>
			</details> -->
		</div>
	</section>
</div>
