<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import InstallButton from '$lib/components/InstallButton.svelte';
	import { openCommandPalette } from '$lib/components/CommandPalette.svelte';
	import { CATEGORIES, TOOLS, categoryHref } from '$lib/toolRegistry';
	import { GITHUB_URL } from '$lib/site';

	const popular = TOOLS.filter((t) => t.popular);
</script>

<footer class="mt-12 border-t pt-6 pb-4 text-center">
	<nav class="mx-auto flex max-w-5xl flex-col gap-6 text-left" aria-label="Site">
		<div class="grid gap-6 sm:grid-cols-3">
			<div>
				<p class="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">Popular</p>
				<ul class="flex flex-col gap-1">
					{#each popular as tool (tool.href)}
						<li>
							<Button variant="link" class="h-auto px-0 py-0.5 text-muted-foreground" href={tool.href}
								>{tool.name}</Button
							>
						</li>
					{/each}
					<li>
						<Button
							variant="link"
							class="h-auto px-0 py-0.5 text-muted-foreground"
							onclick={openCommandPalette}
							>All {TOOLS.length} tools</Button
						>
					</li>
				</ul>
			</div>

			<div>
				<p class="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
					Categories
				</p>
				<ul class="flex flex-col gap-1">
					{#each CATEGORIES as category (category.id)}
						<li>
							<Button
								variant="link"
								class="h-auto px-0 py-0.5 text-muted-foreground"
								href={categoryHref(category.id)}>{category.name}</Button
							>
						</li>
					{/each}
				</ul>
			</div>

			<div>
				<p class="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">Site</p>
				<ul class="flex flex-col gap-1">
					<li>
						<Button variant="link" class="h-auto px-0 py-0.5 text-muted-foreground" href="/about/"
							>About</Button
						>
					</li>
					<li>
						<Button
							variant="link"
							class="h-auto px-0 py-0.5 text-muted-foreground"
							href="/about/#privacy">Privacy</Button
						>
					</li>
					<li>
						<Button
							variant="link"
							class="h-auto px-0 py-0.5 text-muted-foreground"
							href="/analytics/">Analytics</Button
						>
					</li>
					<li>
						<Button
							variant="link"
							class="h-auto px-0 py-0.5 text-muted-foreground"
							href="/contributing/">Contributing</Button
						>
					</li>
					<li>
						<Button
							variant="link"
							class="h-auto px-0 py-0.5 text-muted-foreground"
							href={GITHUB_URL}
							target="_blank"
							rel="noopener noreferrer">GitHub</Button
						>
					</li>
					<li>
						<Button
							variant="link"
							class="h-auto px-0 py-0.5 text-muted-foreground"
							href="https://claytonkruse.com/"
							target="_blank"
							rel="noopener noreferrer">Clayton Kruse</Button
						>
					</li>
					<li class="pt-1"><InstallButton /></li>
				</ul>
			</div>
		</div>

		<p class="text-center text-xs text-muted-foreground">
			English-only for now. Tools run in your browser — see
			<a class="underline underline-offset-2 hover:text-foreground" href="/about/#privacy">Privacy</a>.
		</p>
	</nav>
</footer>
