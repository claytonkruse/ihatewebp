<script lang="ts">
	import InstallButton from '$lib/components/InstallButton.svelte';
	import Wordmark from '$lib/components/Wordmark.svelte';
	import { openCommandPalette } from '$lib/components/CommandPalette.svelte';
	import { CATEGORIES, TOOLS, categoryHref } from '$lib/toolRegistry';
	import { GITHUB_URL } from '$lib/site';

	const popular = TOOLS.filter((t) => t.popular);

	const siteLinks = [
		{ href: '/about/', label: 'About' },
		{ href: '/about/#privacy', label: 'Privacy' },
		{ href: '/analytics/', label: 'Analytics' },
		{ href: '/contributing/', label: 'Contributing' },
		{ href: GITHUB_URL, label: 'GitHub', external: true },
		{ href: 'https://claytonkruse.com/', label: 'Clayton Kruse', external: true }
	] as const;
</script>

<footer class="mt-16 border-t border-border/80 pt-10 pb-12">
	<nav class="mx-auto max-w-5xl text-left" aria-label="Site">
		<div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div class="min-w-0">
				<Wordmark href="/" class="text-2xl" />
				<p class="mt-2 max-w-sm text-sm text-muted-foreground">
					Free browser tools. Files stay on your device —
					<a class="underline underline-offset-2 hover:text-foreground" href="/about/#privacy"
						>privacy</a
					>.
				</p>
			</div>
			<div class="shrink-0">
				<InstallButton />
			</div>
		</div>

		<div class="grid gap-8 sm:grid-cols-12 sm:gap-6">
			<div class="sm:col-span-3">
				<p class="mb-3 text-[0.7rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
					Popular
				</p>
				<ul class="flex flex-col gap-2">
					{#each popular as tool (tool.href)}
						<li>
							<a
								href={tool.href}
								class="text-sm text-foreground/80 transition-colors hover:text-primary"
								>{tool.name}</a
							>
						</li>
					{/each}
					<li>
						<button
							type="button"
							class="text-sm text-muted-foreground transition-colors hover:text-primary"
							onclick={openCommandPalette}
						>
							All {TOOLS.length} tools
						</button>
					</li>
				</ul>
			</div>

			<div class="sm:col-span-5">
				<p class="mb-3 text-[0.7rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
					Categories
				</p>
				<ul class="grid grid-cols-2 gap-x-4 gap-y-2">
					{#each CATEGORIES as category (category.id)}
						<li>
							<a
								href={categoryHref(category.id)}
								class="text-sm text-foreground/80 transition-colors hover:text-primary"
								>{category.name}</a
							>
						</li>
					{/each}
				</ul>
			</div>

			<div class="sm:col-span-4">
				<p class="mb-3 text-[0.7rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
					Site
				</p>
				<ul class="flex flex-col gap-2">
					{#each siteLinks as link (link.href)}
						<li>
							<a
								href={link.href}
								class="text-sm text-foreground/80 transition-colors hover:text-primary"
								{...('external' in link && link.external
									? { target: '_blank', rel: 'noopener noreferrer' }
									: {})}
							>
								{link.label}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</nav>
</footer>

